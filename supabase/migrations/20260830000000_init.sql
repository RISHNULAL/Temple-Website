-- Supabase Migration: Database Schema for Nerayathiri Sree Bhagavathi Temple
-- Location: supabase/migrations/20260830000000_init.sql

create extension if not exists pgcrypto;

-- Enums
create type public.booking_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
create type public.transaction_kind as enum ('income', 'expense');

-- Updated At Trigger Function
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 1. Profiles Table
create table public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute procedure public.update_updated_at_column();

-- 2. Programs Table
create table public.programs (
  id text primary key,
  name text unique not null,
  description text,
  booking_status boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_programs_updated_at
  before update on public.programs
  for each row execute procedure public.update_updated_at_column();

-- 3. Vazhipadus Table
create table public.vazhipadus (
  id text primary key,
  name_ml text not null,
  name_en text not null,
  amount numeric(10,2) not null check(amount >= 0),
  category text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_vazhipadus_updated_at
  before update on public.vazhipadus
  for each row execute procedure public.update_updated_at_column();

-- 4. Program Vazhipadus (Many-to-Many Map)
create table public.program_vazhipadus (
  program_id text references public.programs(id) on delete cascade,
  vazhipadu_id text references public.vazhipadus(id) on delete cascade,
  primary key(program_id, vazhipadu_id)
);

-- 5. Bookings Table
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text unique not null,
  program_id text not null references public.programs(id),
  devotee_name text not null check(length(devotee_name) between 2 and 120),
  birth_star text not null check(length(birth_star) <= 100),
  phone text not null check(length(phone) between 8 and 25),
  email text not null check(length(email) <= 255),
  total_amount numeric(10,2) not null check(total_amount >= 0),
  status public.booking_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_bookings_updated_at
  before update on public.bookings
  for each row execute procedure public.update_updated_at_column();

-- 6. Booking Items Table
create table public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  vazhipadu_id text not null references public.vazhipadus(id),
  quantity integer not null check(quantity > 0 and quantity <= 10),
  amount numeric(10,2) not null check(amount >= 0)
);

-- 7. Calendar Events Table
create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  event_date date not null,
  title text not null,
  title_ml text,
  event_time text,
  description text,
  event_type text default 'general',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_calendar_events_updated_at
  before update on public.calendar_events
  for each row execute procedure public.update_updated_at_column();

-- 8. Gallery Items Table
create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  media_type text not null check (media_type in ('photo', 'video')),
  storage_path text not null,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_gallery_items_updated_at
  before update on public.gallery_items
  for each row execute procedure public.update_updated_at_column();

-- 9. Financial Entries Table
create table public.financial_entries (
  id uuid primary key default gen_random_uuid(),
  entry_type public.transaction_kind not null,
  entry_date date not null default current_date,
  category text not null,
  description text not null,
  amount numeric(12,2) not null check(amount >= 0),
  payment_method text,
  reference text,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_financial_entries_updated_at
  before update on public.financial_entries
  for each row execute procedure public.update_updated_at_column();


-- Helper Functions & Triggers for Auth / Security

-- is_admin helper
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.admin_profiles where user_id = auth.uid());
$$;

-- Trigger to automatically add suryaputhran2006@gmail.com to admin_profiles on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  if new.email = 'suryaputhran2006@gmail.com' then
    insert into public.admin_profiles (user_id, email)
    values (new.id, new.email);
  end if;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Booking RPC Function
create or replace function public.create_booking_request(
  p_program_id text,
  p_devotee_name text,
  p_birth_star text,
  p_phone text,
  p_email text,
  p_items jsonb,
  p_total numeric
)
returns table(reference text) language plpgsql security definer set search_path=public as $$
declare
  v_booking uuid;
  v_reference text;
  v_expected numeric;
  v_item jsonb;
begin
  -- Validate program is open
  if not exists(select 1 from public.programs where id = p_program_id and booking_status) then
    raise exception 'This program is not open for bookings.';
  end if;

  -- Validate items count
  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'You must select between 1 and 20 offerings.';
  end if;

  -- Verify total amount
  select coalesce(sum(v.amount * (x.quantity::int)), 0) into v_expected
  from jsonb_to_recordset(p_items) as x(vazhipadu_id text, quantity int, amount numeric)
  join public.vazhipadus v on v.id = x.vazhipadu_id
  join public.program_vazhipadus pv on pv.vazhipadu_id = v.id and pv.program_id = p_program_id
  where v.active;

  if v_expected <> p_total then
    raise exception 'Offering selection or total amount is invalid. Expected % but got %.', v_expected, p_total;
  end if;

  -- Generate human readable booking reference
  v_reference := 'NRB-' || to_char(current_date, 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  -- Insert Booking
  insert into public.bookings(booking_reference, program_id, devotee_name, birth_star, phone, email, total_amount)
  values(v_reference, p_program_id, p_devotee_name, p_birth_star, p_phone, p_email, p_total)
  returning id into v_booking;

  -- Insert Items
  for v_item in select * from jsonb_array_elements(p_items) loop
    insert into public.booking_items(booking_id, vazhipadu_id, quantity, amount)
    values(v_booking, (v_item->>'vazhipadu_id'), (v_item->>'quantity')::int, (v_item->>'amount')::numeric);
  end loop;

  return query select v_reference;
end;
$$;


-- Enable Row Level Security (RLS)
alter table public.admin_profiles enable row level security;
alter table public.programs enable row level security;
alter table public.vazhipadus enable row level security;
alter table public.program_vazhipadus enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_items enable row level security;
alter table public.calendar_events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.financial_entries enable row level security;


-- Policies

-- Admin Profiles
create policy "admin profiles view own" on public.admin_profiles
  for select using (auth.uid() = user_id);

create policy "admin manages profiles" on public.admin_profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Programs
create policy "public view programs" on public.programs
  for select using (true);

create policy "admin manages programs" on public.programs
  for all using (public.is_admin()) with check (public.is_admin());

-- Vazhipadus
create policy "public view active offerings" on public.vazhipadus
  for select using (active or public.is_admin());

create policy "admin manages offerings" on public.vazhipadus
  for all using (public.is_admin()) with check (public.is_admin());

-- Program Vazhipadus Map
create policy "public view program offerings" on public.program_vazhipadus
  for select using (true);

create policy "admin manages program offerings" on public.program_vazhipadus
  for all using (public.is_admin()) with check (public.is_admin());

-- Bookings
create policy "admin manages bookings" on public.bookings
  for all using (public.is_admin()) with check (public.is_admin());

-- Booking Items
create policy "admin manages booking items" on public.booking_items
  for all using (public.is_admin()) with check (public.is_admin());

-- Calendar Events
create policy "public view calendar events" on public.calendar_events
  for select using (true);

create policy "admin manages calendar events" on public.calendar_events
  for all using (public.is_admin()) with check (public.is_admin());

-- Gallery Items
create policy "public view gallery items" on public.gallery_items
  for select using (published or public.is_admin());

create policy "admin manages gallery items" on public.gallery_items
  for all using (public.is_admin()) with check (public.is_admin());

-- Financial Entries
create policy "admin manages finance" on public.financial_entries
  for all using (public.is_admin()) with check (public.is_admin());


-- Permissions
revoke all on function public.create_booking_request(text, text, text, text, text, jsonb, numeric) from public;
grant execute on function public.create_booking_request(text, text, text, text, text, jsonb, numeric) to anon, authenticated;


-- Storage Bucket setup
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do nothing;

create policy "public read gallery bucket"
  on storage.objects for select using (bucket_id = 'gallery');

create policy "admin manages gallery bucket"
  on storage.objects for all using (bucket_id = 'gallery' and public.is_admin())
  with check (bucket_id = 'gallery' and public.is_admin());


-- Seed Data

-- Programs
insert into public.programs(id, name, description) values
  ('monthly', 'Monthly Pooja', 'A monthly devotional observance. Schedule and availability are administered by the temple.'),
  ('ulsavam', 'Annual Ulsavam', 'Festival offerings. Availability may change according to the official programme.'),
  ('mandalam', 'Mandalam 41', 'Mandalam observance offerings.'),
  ('kuligan', 'Kuligan Pooja', 'Programme details to be added by the temple.'),
  ('yazham', 'Yazham Pooja', 'Programme details to be added by the temple.')
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description;

-- Vazhipadus
insert into public.vazhipadus(id, name_ml, name_en, amount, category) values
  ('pushpanjali', 'പുഷ്പാഞ്ജലി', 'Pushpanjali', 10, 'regular'),
  ('raktha', 'രക്ത പുഷ്പാഞ്ജലി', 'Raktha Pushpanjali', 15, 'regular'),
  ('neyvilakku', 'നെയ് വിളക്ക്', 'Ghee Lamp', 20, 'regular'),
  ('vilakkumala', 'വിളക്കുമാല', 'Lamp Garland', 50, 'regular'),
  ('bhagavathi', 'ഭഗവതി പൂജ', 'Bhagavathi Pooja', 100, 'regular'),
  ('guruthi', 'ഗുരുതി (മണ്ഡലം 41 ന്)', 'Guruthi – Mandalam 41', 500, 'mandalam'),
  ('ulsavaguruthi', 'ഉത്സവ ഗുരുതി', 'Ulsava Guruthi', 1000, 'ulsavam'),
  ('fee', 'ഉത്സവ ഫീസ് ഭഗവതി സേവം', 'Ulsava Fee Bhagavathi Sevam', 100, 'ulsavam'),
  ('choroonu', 'ചോറൂണ്', 'Choroonu Ceremony', 250, 'ceremony'),
  ('ezhuthiniruthal', 'എഴുത്തിനിരുത്തൽ', 'Ezhuthiniruthal', 100, 'ceremony')
on conflict (id) do update set
  name_ml = excluded.name_ml,
  name_en = excluded.name_en,
  amount = excluded.amount,
  category = excluded.category;

-- Program-Vazhipadu Mappings
insert into public.program_vazhipadus(program_id, vazhipadu_id) values
  ('monthly', 'pushpanjali'),
  ('monthly', 'raktha'),
  ('monthly', 'neyvilakku'),
  ('monthly', 'vilakkumala'),
  ('monthly', 'bhagavathi'),
  ('monthly', 'choroonu'),
  ('monthly', 'ezhuthiniruthal'),
  ('ulsavam', 'vilakkumala'),
  ('ulsavam', 'bhagavathi'),
  ('ulsavam', 'ulsavaguruthi'),
  ('ulsavam', 'fee'),
  ('mandalam', 'neyvilakku'),
  ('mandalam', 'guruthi'),
  ('kuligan', 'pushpanjali'),
  ('kuligan', 'raktha'),
  ('yazham', 'pushpanjali'),
  ('yazham', 'neyvilakku')
on conflict do nothing;
