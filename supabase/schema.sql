create extension if not exists pgcrypto;

create table if not exists public.rill_admins(
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);

create table if not exists public.booking_requests(
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 name text not null check(char_length(name) between 2 and 120),
 phone text not null check(char_length(phone) between 7 and 40),
 email text,
 request_type text not null default 'Book a service',
 service text not null,
 selected_services jsonb not null default '[]'::jsonb,
 property_type text,
 location text,
 address text,
 latitude double precision,
 longitude double precision,
 location_method text,
 urgency text not null default 'Standard request',
 preferred_time text,
 description text not null check(char_length(description) between 5 and 5000),
 preferred_date date,
 estimate_low numeric(10,2),
 estimate_high numeric(10,2),
 location_fee numeric(10,2) not null default 0,
 route_distance_km numeric(8,2),
 estimate_label text,
 status text not null default 'new' check(status in('new','reviewing','contacted','scheduled','completed','closed')),
 admin_notes text
);

alter table public.booking_requests add column if not exists selected_services jsonb not null default '[]'::jsonb;
alter table public.booking_requests add column if not exists address text;
alter table public.booking_requests add column if not exists preferred_time text;
alter table public.booking_requests add column if not exists location_fee numeric(10,2) not null default 0;
alter table public.booking_requests add column if not exists route_distance_km numeric(8,2);
alter table public.booking_requests add column if not exists latitude double precision;
alter table public.booking_requests add column if not exists longitude double precision;
alter table public.booking_requests add column if not exists location_method text;
alter table public.booking_requests add column if not exists urgency text not null default 'Standard request';
alter table public.booking_requests alter column request_type drop default;
alter table public.booking_requests drop constraint if exists booking_requests_request_type_check;
alter table public.booking_requests add constraint booking_requests_request_type_check check(request_type in('Book a service','Request a quote','Request an assessment','Commercial enquiry','RILL Care enquiry','General enquiry'));

create table if not exists public.rill_service_areas(
 id uuid primary key default gen_random_uuid(),
 region text not null,
 area_group text not null default 'Other areas',
 municipality text,
 area_name text not null unique,
 travel_fee numeric(10,2) not null default 0 check(travel_fee>=0),
 coverage_status text not null default 'review_required' check(coverage_status in('active','review_required','not_served')),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

alter table public.rill_service_areas add column if not exists area_group text not null default 'Other areas';

insert into public.rill_service_areas(region,area_group,area_name,travel_fee,coverage_status) values
('Central Region','Kasoa & nearby','Kasoa',0,'review_required'),
('Central Region','Kasoa & nearby','Opeikuma',10,'review_required'),
('Central Region','Kasoa & nearby','Ofaakor',10,'review_required'),
('Central Region','Kasoa & nearby','Nyanyano',10,'review_required'),
('Central Region','Kasoa & nearby','Buduburam',10,'review_required'),
('Greater Accra','Accra West & Central','Weija',20,'review_required'),
('Greater Accra','Accra West & Central','Mallam',25,'review_required'),
('Greater Accra','Accra West & Central','McCarthy Hill',35,'review_required'),
('Greater Accra','Accra West & Central','Dansoman',30,'review_required'),
('Greater Accra','Accra West & Central','Odorkor',35,'review_required'),
('Greater Accra','Accra West & Central','Kaneshie',35,'review_required'),
('Greater Accra','Accra West & Central','Accra Central',40,'review_required'),
('Greater Accra','Greater Accra — other locations','Madina',45,'review_required'),
('Greater Accra','Greater Accra — other locations','Adenta',45,'review_required'),
('Greater Accra','Greater Accra — other locations','East Legon',45,'review_required'),
('Greater Accra','Greater Accra — other locations','Tema',45,'review_required'),
('Greater Accra','Greater Accra — other locations','Spintex',45,'review_required'),
('Greater Accra','Greater Accra — other locations','Achimota',40,'review_required'),
('Greater Accra','Greater Accra — other locations','Lapaz',40,'review_required')
on conflict(area_name) do nothing;

alter table public.rill_admins enable row level security;
alter table public.booking_requests enable row level security;
alter table public.rill_service_areas add column if not exists area_group text not null default 'Other areas';
alter table public.rill_service_areas enable row level security;

drop policy if exists "admins can read own admin membership" on public.rill_admins;
create policy "admins can read own admin membership" on public.rill_admins for select to authenticated using(user_id=auth.uid());
drop policy if exists "public can submit booking requests" on public.booking_requests;
create policy "public can submit booking requests" on public.booking_requests for insert to anon,authenticated with check(status='new' and admin_notes is null);
drop policy if exists "admins can read booking requests" on public.booking_requests;
create policy "admins can read booking requests" on public.booking_requests for select to authenticated using(exists(select 1 from public.rill_admins a where a.user_id=auth.uid()));
drop policy if exists "admins can update booking requests" on public.booking_requests;
create policy "admins can update booking requests" on public.booking_requests for update to authenticated using(exists(select 1 from public.rill_admins a where a.user_id=auth.uid())) with check(exists(select 1 from public.rill_admins a where a.user_id=auth.uid()));
drop policy if exists "public can read active service areas" on public.rill_service_areas;
create policy "public can read active service areas" on public.rill_service_areas for select to anon,authenticated using(is_active=true);
drop policy if exists "admins can manage service areas" on public.rill_service_areas;
create policy "admins can manage service areas" on public.rill_service_areas for all to authenticated using(exists(select 1 from public.rill_admins a where a.user_id=auth.uid())) with check(exists(select 1 from public.rill_admins a where a.user_id=auth.uid()));

revoke all on public.rill_admins from anon,authenticated;
grant select on public.rill_admins to authenticated;
revoke all on public.booking_requests from anon,authenticated;
grant insert(name,phone,email,request_type,service,selected_services,property_type,location,address,latitude,longitude,location_method,urgency,preferred_time,description,preferred_date,estimate_low,estimate_high,location_fee,route_distance_km,estimate_label) on public.booking_requests to anon,authenticated;
grant select,update on public.booking_requests to authenticated;
grant select on public.rill_service_areas to anon,authenticated;
grant insert,update,delete on public.rill_service_areas to authenticated;

-- Private customer photo storage for booking requests.
alter table public.booking_requests add column if not exists photo_paths text[] not null default '{}';

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('booking-photos','booking-photos',false,8388608,array['image/jpeg','image/png','image/webp','image/heic','image/heif','image/avif'])
on conflict(id) do update set public=false,file_size_limit=8388608,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "RILL customers can upload booking photos" on storage.objects;
create policy "RILL customers can upload booking photos"
on storage.objects for insert to anon,authenticated
with check(bucket_id='booking-photos' and name like 'incoming/%');

drop policy if exists "RILL admins can view booking photos" on storage.objects;
create policy "RILL admins can view booking photos"
on storage.objects for select to authenticated
using(bucket_id='booking-photos' and exists(select 1 from public.rill_admins a where a.user_id=auth.uid()));

revoke all on public.booking_requests from anon,authenticated;
grant insert(name,phone,email,request_type,service,selected_services,property_type,location,address,latitude,longitude,location_method,urgency,preferred_time,description,preferred_date,estimate_low,estimate_high,location_fee,route_distance_km,estimate_label,photo_paths) on public.booking_requests to anon,authenticated;
grant select,update on public.booking_requests to authenticated;
