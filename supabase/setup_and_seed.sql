-- Consolidated & Idempotent Supabase Setup and Seed Script
-- Project: Nerayathiri Sree Bhagavathi Temple
-- Safe to run on a fresh Supabase database OR an existing UUID-based database
-- (after 20260830100000_refined_schema.sql).
--
-- WARNING: If your database still uses the legacy text-ID schema from
-- supabase/schema.sql or 20260830000000_init.sql, run
-- supabase/migrations/20260830100000_refined_schema.sql first (note: it drops
-- legacy booking/finance/program tables), then run this script.

create extension if not exists pgcrypto;

create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 1. Admin Profiles
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists update_admin_profiles_updated_at on public.admin_profiles;
create trigger update_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute procedure public.update_updated_at_column();

-- 2. Programs
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists update_programs_updated_at on public.programs;
create trigger update_programs_updated_at
  before update on public.programs
  for each row execute procedure public.update_updated_at_column();

-- 3. Vazhipadus
create table if not exists public.vazhipadus (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  name text not null,
  name_ml text not null,
  description text,
  amount numeric(10,2) not null check(amount >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists update_vazhipadus_updated_at on public.vazhipadus;
create trigger update_vazhipadus_updated_at
  before update on public.vazhipadus
  for each row execute procedure public.update_updated_at_column();

-- 4. Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text unique not null,
  devotee_name text not null check(length(devotee_name) between 2 and 120),
  nakshatra text not null check(length(nakshatra) <= 100),
  phone text not null check(length(phone) between 8 and 25),
  email text not null check(length(email) <= 255),
  program_id uuid not null references public.programs(id),
  total_amount numeric(10,2) not null check(total_amount >= 0),
  payment_status text not null default 'pending' check(payment_status in ('pending', 'verified', 'rejected')),
  booking_status text not null default 'pending' check(booking_status in ('pending', 'confirmed', 'completed', 'cancelled')),
  payment_proof_path text,
  booking_date date not null,
  booking_time text not null,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists update_bookings_updated_at on public.bookings;
create trigger update_bookings_updated_at
  before update on public.bookings
  for each row execute procedure public.update_updated_at_column();

-- 5. Booking Items
create table if not exists public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  vazhipadu_id uuid not null references public.vazhipadus(id),
  quantity integer not null check(quantity > 0 and quantity <= 10),
  unit_amount numeric(10,2) not null check(unit_amount >= 0),
  total_amount numeric(10,2) not null check(total_amount >= 0),
  created_at timestamptz not null default now()
);

-- 6. Calendar Events
create table if not exists public.calendar_events (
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

drop trigger if exists update_calendar_events_updated_at on public.calendar_events;
create trigger update_calendar_events_updated_at
  before update on public.calendar_events
  for each row execute procedure public.update_updated_at_column();

-- 7. Gallery Items
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  media_type text not null check (media_type in ('photo', 'video')),
  storage_path text not null,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists update_gallery_items_updated_at on public.gallery_items;
create trigger update_gallery_items_updated_at
  before update on public.gallery_items
  for each row execute procedure public.update_updated_at_column();

-- 8. Temple Income
create table if not exists public.temple_income (
  id uuid primary key default gen_random_uuid(),
  income_name text not null,
  category text not null,
  amount numeric(12,2) not null check(amount >= 0),
  income_date date not null default current_date,
  description text not null,
  receipt_path text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- 9. Temple Expenses
create table if not exists public.temple_expenses (
  id uuid primary key default gen_random_uuid(),
  expense_name text not null,
  category text not null,
  amount numeric(12,2) not null check(amount >= 0),
  expense_date date not null default current_date,
  description text not null,
  bill_path text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Helper Functions
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.admin_profiles where user_id = auth.uid());
$$;

create or replace function public.handle_new_user()
returns trigger as $$
begin
  if new.email = 'suryaputhran2006@gmail.com' then
    insert into public.admin_profiles (user_id, email)
    values (new.id, new.email)
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Booking RPC (matches src/services/bookingService.ts)
create or replace function public.create_booking_request(
  p_program_id uuid,
  p_devotee_name text,
  p_nakshatra text,
  p_phone text,
  p_email text,
  p_booking_date date,
  p_booking_time text,
  p_payment_proof_path text,
  p_items jsonb,
  p_total numeric
)
returns table(reference text) language plpgsql security definer set search_path=public as $$
declare
  v_booking uuid;
  v_reference text;
  v_expected numeric;
  v_item jsonb;
  v_vazhipadu_price numeric;
begin
  if not exists(select 1 from public.programs where id = p_program_id and is_active) then
    raise exception 'This program is not active for bookings.';
  end if;

  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'You must select between 1 and 20 offerings.';
  end if;

  v_expected := 0;
  for v_item in select * from jsonb_array_elements(p_items) loop
    select amount into v_vazhipadu_price
    from public.vazhipadus
    where id = (v_item->>'vazhipadu_id')::uuid and program_id = p_program_id and is_active;

    if v_vazhipadu_price is null then
      raise exception 'Invalid or inactive vazhipadu selected.';
    end if;

    v_expected := v_expected + (v_vazhipadu_price * (v_item->>'quantity')::int);
  end loop;

  if v_expected <> p_total then
    raise exception 'Total amount calculation mismatch. Expected % but got %.', v_expected, p_total;
  end if;

  v_reference := 'NRB-' || to_char(current_date, 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.bookings(
    booking_reference, devotee_name, nakshatra, phone, email, program_id,
    total_amount, payment_status, booking_status, payment_proof_path,
    booking_date, booking_time
  )
  values(
    v_reference, p_devotee_name, p_nakshatra, p_phone, p_email, p_program_id,
    p_total, 'pending', 'pending', p_payment_proof_path,
    p_booking_date, p_booking_time
  )
  returning id into v_booking;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select amount into v_vazhipadu_price
    from public.vazhipadus
    where id = (v_item->>'vazhipadu_id')::uuid;

    insert into public.booking_items(booking_id, vazhipadu_id, quantity, unit_amount, total_amount)
    values(
      v_booking,
      (v_item->>'vazhipadu_id')::uuid,
      (v_item->>'quantity')::int,
      v_vazhipadu_price,
      (v_vazhipadu_price * (v_item->>'quantity')::int)
    );
  end loop;

  return query select v_reference;
end;
$$;

revoke all on function public.create_booking_request(uuid, text, text, text, text, date, text, text, jsonb, numeric) from public;
grant execute on function public.create_booking_request(uuid, text, text, text, text, date, text, text, jsonb, numeric) to anon, authenticated;

-- Enable Row Level Security
alter table public.admin_profiles enable row level security;
alter table public.programs enable row level security;
alter table public.vazhipadus enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_items enable row level security;
alter table public.calendar_events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.temple_income enable row level security;
alter table public.temple_expenses enable row level security;

-- RLS Policies
drop policy if exists "admin profiles view own" on public.admin_profiles;
create policy "admin profiles view own" on public.admin_profiles
  for select using (auth.uid() = user_id);
drop policy if exists "admin manages profiles" on public.admin_profiles;
create policy "admin manages profiles" on public.admin_profiles
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public view active programs" on public.programs;
create policy "public view active programs" on public.programs
  for select using (is_active = true or public.is_admin());
drop policy if exists "admin manages programs" on public.programs;
create policy "admin manages programs" on public.programs
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public view active vazhipadus" on public.vazhipadus;
create policy "public view active vazhipadus" on public.vazhipadus
  for select using (is_active = true or public.is_admin());
drop policy if exists "admin manages vazhipadus" on public.vazhipadus;
create policy "admin manages vazhipadus" on public.vazhipadus
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manages bookings" on public.bookings;
create policy "admin manages bookings" on public.bookings
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manages booking items" on public.booking_items;
create policy "admin manages booking items" on public.booking_items
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public view calendar events" on public.calendar_events;
create policy "public view calendar events" on public.calendar_events
  for select using (true);
drop policy if exists "admin manages calendar events" on public.calendar_events;
create policy "admin manages calendar events" on public.calendar_events
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public view gallery items" on public.gallery_items;
create policy "public view gallery items" on public.gallery_items
  for select using (published or public.is_admin());
drop policy if exists "admin manages gallery items" on public.gallery_items;
create policy "admin manages gallery items" on public.gallery_items
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manages income" on public.temple_income;
create policy "admin manages income" on public.temple_income
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manages expenses" on public.temple_expenses;
create policy "admin manages expenses" on public.temple_expenses
  for all using (public.is_admin()) with check (public.is_admin());

-- Storage Buckets
insert into storage.buckets (id, name, public) values
  ('gallery', 'gallery', true),
  ('payment-proofs', 'payment-proofs', false),
  ('expense-bills', 'expense-bills', false),
  ('income-receipts', 'income-receipts', false)
on conflict (id) do nothing;

drop policy if exists "public read gallery bucket" on storage.objects;
create policy "public read gallery bucket"
  on storage.objects for select using (bucket_id = 'gallery');
drop policy if exists "admin manages gallery bucket" on storage.objects;
create policy "admin manages gallery bucket"
  on storage.objects for all using (bucket_id = 'gallery' and public.is_admin())
  with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "public insert proof" on storage.objects;
create policy "public insert proof"
  on storage.objects for insert with check (bucket_id = 'payment-proofs');
drop policy if exists "admin read proof" on storage.objects;
create policy "admin read proof"
  on storage.objects for select using (bucket_id = 'payment-proofs' and public.is_admin());
drop policy if exists "admin delete proof" on storage.objects;
create policy "admin delete proof"
  on storage.objects for delete using (bucket_id = 'payment-proofs' and public.is_admin());

drop policy if exists "admin select bills" on storage.objects;
create policy "admin select bills"
  on storage.objects for select using (bucket_id = 'expense-bills' and public.is_admin());
drop policy if exists "admin insert bills" on storage.objects;
create policy "admin insert bills"
  on storage.objects for insert with check (bucket_id = 'expense-bills' and public.is_admin());
drop policy if exists "admin delete bills" on storage.objects;
create policy "admin delete bills"
  on storage.objects for delete using (bucket_id = 'expense-bills' and public.is_admin());

drop policy if exists "admin select receipts" on storage.objects;
create policy "admin select receipts"
  on storage.objects for select using (bucket_id = 'income-receipts' and public.is_admin());
drop policy if exists "admin insert receipts" on storage.objects;
create policy "admin insert receipts"
  on storage.objects for insert with check (bucket_id = 'income-receipts' and public.is_admin());
drop policy if exists "admin delete receipts" on storage.objects;
create policy "admin delete receipts"
  on storage.objects for delete using (bucket_id = 'income-receipts' and public.is_admin());

-- Seed Data: Programs
insert into public.programs(id, name, description, is_active) values
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1', 'Monthly Pooja', 'A monthly devotional observance. Schedule and availability are administered by the temple.', true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f2', 'Annual Ulsavam', 'Thalappoli Mahotsavam — January 23–24, 2027 (Saturday–Sunday, 1202 Makaram 9–10). Festival offerings. Availability may change according to the official programme.', true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f3', 'Mandalam 41', 'Mandalam observance offerings.', true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f4', 'Guligan Pooja', 'Programme details to be added by the temple.', true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f5', 'Yazham Pooja', 'Programme details to be added by the temple.', true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  is_active = excluded.is_active;

-- Seed Data: Vazhipadus
insert into public.vazhipadus(id, program_id, name, name_ml, amount, is_active) values
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f101', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1', 'Pushpanjali', 'പുഷ്പാഞ്ജലി', 10, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f102', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1', 'Raktha Pushpanjali', 'രക്ത പുഷ്പാഞ്ജലി', 15, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f103', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1', 'Ghee Lamp', 'നെയ് വിളക്ക്', 20, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f104', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1', 'Lamp Garland', 'വിളക്കുമാല', 50, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f105', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1', 'Bhagavathi Pooja', 'ഭഗവതി പൂജ', 100, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f106', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1', 'Choroonu Ceremony', 'ചോറൂണ്', 250, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f107', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1', 'Ezhuthiniruthal', 'എഴുത്തിനിരുത്തൽ', 100, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f201', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f2', 'Lamp Garland', 'വിളക്കുമാല', 50, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f202', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f2', 'Bhagavathi Pooja', 'ഭഗവതി പൂജ', 100, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f203', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f2', 'Ulsava Guruthi', 'ഉത്സവ ഗുരുതി', 1000, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f204', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f2', 'Ulsava Fee Bhagavathi Sevam', 'ഉത്സവ ഫീസ് ഭഗവതി സേവം', 100, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f301', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f3', 'Ghee Lamp', 'നെയ് വിളക്ക്', 20, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f302', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f3', 'Guruthi – Mandalam 41', 'ഗുരുതി (മണ്ഡലം 41 ന്)', 500, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f401', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f4', 'Pushpanjali', 'പുഷ്പാഞ്ജലി', 10, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f402', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f4', 'Raktha Pushpanjali', 'രക്ത പുഷ്പാഞ്ജലി', 15, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f501', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f5', 'Pushpanjali', 'പുഷ്പാഞ്ജലി', 10, true),
  ('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f502', '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f5', 'Ghee Lamp', 'നെയ് വിളക്ക്', 20, true)
on conflict (id) do update set
  program_id = excluded.program_id,
  name = excluded.name,
  name_ml = excluded.name_ml,
  amount = excluded.amount,
  is_active = excluded.is_active;

-- Seed Data: Annual Ulsavam / Thalappoli Mahotsavam 2027 Calendar Events
insert into public.calendar_events (event_date, title, title_ml, event_time, description, event_type)
select
  '2027-01-23'::date,
  'Annual Ulsavam / Thalappoli Mahotsavam — Day 1',
  'വാർഷിക ഉത്സവം / താലപ്പൊലി മഹോത്സവം — ഒന്നാം ദിവസം (1202 മകരം 9)',
  '4:30 AM onwards',
  'Saturday, January 23, 2027 (1202 Makaram 9). Special poojas, rituals, and devotional programmes.',
  'festival'
where not exists (
  select 1 from public.calendar_events
  where event_date = '2027-01-23'::date and event_type = 'festival'
);

insert into public.calendar_events (event_date, title, title_ml, event_time, description, event_type)
select
  '2027-01-24'::date,
  'Annual Ulsavam / Thalappoli Mahotsavam — Day 2',
  'വാർഷിക ഉത്സവം / താലപ്പൊലി മഹോത്സവം — രണ്ടാം ദിവസം (1202 മകരം 10)',
  'Concludes at 10:00 AM',
  'Sunday, January 24, 2027 (1202 Makaram 10). Concluding festival rituals and blessings.',
  'festival'
where not exists (
  select 1 from public.calendar_events
  where event_date = '2027-01-24'::date and event_type = 'festival'
);
