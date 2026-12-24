-- Strict Email-Based RLS Policies for public.finance_records
-- Project: Nerayathiri Sree Bagavathi Temple
-- Safe & idempotent: run in Supabase SQL Editor.

create or replace function public.is_finance_authorized()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in ('suryaputhran2006@gmail.com');
$$;

alter table public.finance_records enable row level security;

drop policy if exists "finance email manages records" on public.finance_records;
create policy "finance email manages records"
  on public.finance_records
  for all
  using (public.is_finance_authorized())
  with check (public.is_finance_authorized());
