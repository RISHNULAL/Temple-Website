-- Run this file in the Supabase SQL Editor. Never expose a service-role key in the browser.
create extension if not exists pgcrypto;
create type booking_status as enum ('pending','confirmed','completed','cancelled');
create type transaction_kind as enum ('income','expense');

create table public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz not null default now()
);
create table public.programs (
  id text primary key, name text unique not null, description text,
  booking_status boolean not null default true, created_at timestamptz not null default now()
);
create table public.vazhipadus (
  id text primary key, name_ml text not null, name_en text not null,
  amount numeric(10,2) not null check(amount >= 0), category text, active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.program_vazhipadus (
  program_id text references public.programs(id) on delete cascade,
  vazhipadu_id text references public.vazhipadus(id) on delete cascade,
  primary key(program_id,vazhipadu_id)
);
create table public.bookings (
  id uuid primary key default gen_random_uuid(), booking_reference text unique not null,
  program_id text not null references public.programs(id), devotee_name text not null check(length(devotee_name) between 2 and 120),
  birth_star text not null check(length(birth_star) <= 100), phone text not null check(length(phone) between 8 and 25),
  email text not null check(length(email) <= 255), total_amount numeric(10,2) not null check(total_amount >= 0),
  status booking_status not null default 'pending', created_at timestamptz not null default now()
);
create table public.booking_items (
  id uuid primary key default gen_random_uuid(), booking_id uuid not null references public.bookings(id) on delete cascade,
  vazhipadu_id text not null references public.vazhipadus(id), quantity integer not null check(quantity > 0 and quantity <= 10),
  amount numeric(10,2) not null check(amount >= 0)
);
create table public.financial_entries (
  id uuid primary key default gen_random_uuid(), entry_type transaction_kind not null, entry_date date not null default current_date,
  category text not null, description text not null, amount numeric(12,2) not null check(amount >= 0),
  payment_method text, reference text, notes text, created_at timestamptz not null default now(), created_by uuid references auth.users(id)
);
create table public.calendar_events (
  id uuid primary key default gen_random_uuid(), event_date date not null, title text not null, event_time text,
  description text, created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.admin_profiles where user_id=auth.uid());
$$;
create or replace function public.create_booking_request(p_program_id text,p_devotee_name text,p_birth_star text,p_phone text,p_email text,p_items jsonb,p_total numeric)
returns table(reference text) language plpgsql security definer set search_path=public as $$
declare v_booking uuid; v_reference text; v_expected numeric; v_item jsonb;
begin
  if not exists(select 1 from programs where id=p_program_id and booking_status) then raise exception 'This programme is not open for booking'; end if;
  if jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>20 then raise exception 'Choose between 1 and 20 offerings'; end if;
  select coalesce(sum(v.amount*(x.quantity::int)),0) into v_expected from jsonb_to_recordset(p_items) as x(vazhipadu_id text,quantity int,amount numeric) join vazhipadus v on v.id=x.vazhipadu_id join program_vazhipadus pv on pv.vazhipadu_id=v.id and pv.program_id=p_program_id where v.active;
  if v_expected<>p_total then raise exception 'Offering selection or total is invalid'; end if;
  v_reference:='NRB-'||to_char(current_date,'YYYY')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
  insert into bookings(booking_reference,program_id,devotee_name,birth_star,phone,email,total_amount) values(v_reference,p_program_id,p_devotee_name,p_birth_star,p_phone,p_email,p_total) returning id into v_booking;
  for v_item in select * from jsonb_array_elements(p_items) loop
  insert into booking_items(booking_id,vazhipadu_id,quantity,amount) values(v_booking,(v_item->>'vazhipadu_id'),(v_item->>'quantity')::int,(v_item->>'amount')::numeric);
  end loop;
  return query select v_reference;
end $$;

alter table public.admin_profiles enable row level security; alter table public.programs enable row level security; alter table public.vazhipadus enable row level security; alter table public.program_vazhipadus enable row level security; alter table public.bookings enable row level security; alter table public.booking_items enable row level security; alter table public.financial_entries enable row level security; alter table public.calendar_events enable row level security;
create policy "admin profiles own" on public.admin_profiles for select using(auth.uid()=user_id);
create policy "public read active programs" on public.programs for select using(true);
create policy "admin manages programs" on public.programs for all using(public.is_admin()) with check(public.is_admin());
create policy "public read active offerings" on public.vazhipadus for select using(active);
create policy "admin manages offerings" on public.vazhipadus for all using(public.is_admin()) with check(public.is_admin());
create policy "public read mappings" on public.program_vazhipadus for select using(true);
create policy "admin manages mappings" on public.program_vazhipadus for all using(public.is_admin()) with check(public.is_admin());
create policy "admin views bookings" on public.bookings for select using(public.is_admin());
create policy "admin updates bookings" on public.bookings for update using(public.is_admin()) with check(public.is_admin());
create policy "admin views items" on public.booking_items for select using(public.is_admin());
create policy "admin manages finance" on public.financial_entries for all using(public.is_admin()) with check(public.is_admin());
create policy "public read calendar" on public.calendar_events for select using(true);
create policy "admin manages calendar" on public.calendar_events for all using(public.is_admin()) with check(public.is_admin());
revoke all on function public.create_booking_request(text,text,text,text,text,jsonb,numeric) from public; grant execute on function public.create_booking_request(text,text,text,text,text,jsonb,numeric) to anon,authenticated;
-- Initial programmes that match the public booking UI (they remain editable by admins):
insert into public.programs(id,name,description) values
 ('monthly','Monthly Pooja','Monthly devotional observance'),('ulsavam','Annual Ulsavam','Festival offerings'),('mandalam','Mandalam 41','Mandalam observance'),('kuligan','Kuligan Pooja','Programme details to be added'),('yazham','Yazham Pooja','Programme details to be added');
insert into public.vazhipadus(id,name_ml,name_en,amount,category) values
 ('pushpanjali','പുഷ്പാഞ്ജലി','Pushpanjali',10,'regular'),('raktha','രക്ത പുഷ്പാഞ്ജലി','Raktha Pushpanjali',15,'regular'),('neyvilakku','നെയ് വിളക്ക്','Ghee Lamp',20,'regular'),('vilakkumala','വിളക്കുമാല','Lamp Garland',50,'regular'),('bhagavathi','ഭഗവതി പൂജ','Bhagavathi Pooja',100,'regular'),('guruthi','ഗുരുതി (മണ്ഡലം 41 ന്)','Guruthi – Mandalam 41',500,'mandalam'),('ulsavaguruthi','ഉത്സവ ഗുരുതി','Ulsava Guruthi',1000,'ulsavam'),('fee','ഉത്സവ ഫീസ് ഭഗവതി സേവം','Ulsava Fee Bhagavathi Sevam',100,'ulsavam'),('choroonu','ചോറൂണ്','Choroonu Ceremony',250,'ceremony'),('ezhuthiniruthal','എഴുത്തിനിരുത്തൽ','Ezhuthiniruthal',100,'ceremony');
insert into public.program_vazhipadus(program_id,vazhipadu_id) values
 ('monthly','pushpanjali'),('monthly','raktha'),('monthly','neyvilakku'),('monthly','vilakkumala'),('monthly','bhagavathi'),('monthly','choroonu'),('monthly','ezhuthiniruthal'),('ulsavam','vilakkumala'),('ulsavam','bhagavathi'),('ulsavam','ulsavaguruthi'),('ulsavam','fee'),('mandalam','neyvilakku'),('mandalam','guruthi'),('kuligan','pushpanjali'),('kuligan','raktha'),('yazham','pushpanjali'),('yazham','neyvilakku');
-- After creating the authorised user in Supabase Auth, add them once (replace UUID):
-- insert into public.admin_profiles(user_id,email) values ('AUTH_USER_UUID','suryaputhran2006@gmail.com');
