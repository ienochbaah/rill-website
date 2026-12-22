-- RILL booking requests: apply in the Supabase SQL Editor.
-- Public website visitors may INSERT requests only. Only authenticated users listed
-- in public.rill_admins may SELECT or UPDATE requests. Never expose service_role keys.
create extension if not exists pgcrypto;

create table if not exists public.rill_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 40),
  email text,
  request_type text not null check (request_type in ('Request a quote','Book a service')),
  service text not null,
  property_type text,
  location text,
  description text not null check (char_length(description) between 5 and 5000),
  preferred_date date,
  estimate_low numeric(10,2),
  estimate_high numeric(10,2),
  estimate_label text,
  status text not null default 'new' check (status in ('new','reviewing','contacted','scheduled','completed','closed')),
  admin_notes text
);

alter table public.rill_admins enable row level security;
alter table public.booking_requests enable row level security;

drop policy if exists "admins can read own admin membership" on public.rill_admins;
create policy "admins can read own admin membership" on public.rill_admins
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "public can submit booking requests" on public.booking_requests;
create policy "public can submit booking requests" on public.booking_requests
  for insert to anon, authenticated
  with check (status = 'new' and admin_notes is null);

drop policy if exists "admins can read booking requests" on public.booking_requests;
create policy "admins can read booking requests" on public.booking_requests
  for select to authenticated using (
    exists (select 1 from public.rill_admins a where a.user_id = auth.uid())
  );

drop policy if exists "admins can update booking requests" on public.booking_requests;
create policy "admins can update booking requests" on public.booking_requests
  for update to authenticated
  using (exists (select 1 from public.rill_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.rill_admins a where a.user_id = auth.uid()));

revoke all on public.rill_admins from anon, authenticated;
grant select on public.rill_admins to authenticated;
revoke all on public.booking_requests from anon, authenticated;
grant insert (name, phone, email, request_type, service, property_type, location, description, preferred_date, estimate_low, estimate_high, estimate_label) on public.booking_requests to anon, authenticated;
grant select, update on public.booking_requests to authenticated;
