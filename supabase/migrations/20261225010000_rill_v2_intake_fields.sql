-- RILL Website V2: extend the existing intake record without deleting legacy customer/job data.
alter table public.booking_requests
  add column if not exists booking_reference text,
  add column if not exists pillar text,
  add column if not exists source_page text,
  add column if not exists campaign_params jsonb not null default '{}'::jsonb,
  add column if not exists channel text not null default 'website',
  add column if not exists consent boolean not null default false,
  add column if not exists consent_at timestamptz,
  add column if not exists request_payload jsonb not null default '{}'::jsonb,
  add column if not exists estimator_result jsonb,
  add column if not exists updated_at timestamptz not null default now();

update public.booking_requests
set booking_reference = 'RILL-' || to_char(created_at at time zone 'UTC','YYYYMMDD') || '-' || upper(substr(replace(id::text,'-',''),1,6))
where booking_reference is null;

create unique index if not exists booking_requests_reference_uidx
  on public.booking_requests(booking_reference);

create or replace function public.rill_set_booking_reference()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if new.booking_reference is null or length(trim(new.booking_reference)) = 0 then
    new.booking_reference := 'RILL-' || to_char(coalesce(new.created_at,now()) at time zone 'UTC','YYYYMMDD') || '-' || upper(substr(replace(coalesce(new.id,gen_random_uuid())::text,'-',''),1,6));
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists rill_booking_reference_before_insert on public.booking_requests;
create trigger rill_booking_reference_before_insert
before insert on public.booking_requests
for each row execute function public.rill_set_booking_reference();

drop trigger if exists rill_booking_updated_at on public.booking_requests;
create trigger rill_booking_updated_at
before update on public.booking_requests
for each row execute function public.rill_set_booking_reference();

alter table public.booking_requests drop constraint if exists booking_requests_request_type_check;
alter table public.booking_requests add constraint booking_requests_request_type_check
check (request_type in (
 'Book a service','Request a quote','Request an assessment','Commercial enquiry',
 'RILL Care enquiry','General enquiry','Repair or emergency','Project or renovation',
 'RILL360 maintenance','Estate or commercial client','Partner enquiry','Career interest',
 'Feedback','Complaint','Ask a Plumber','Estate tenant fault report','Waitlist'
));

alter table public.booking_requests enable row level security;
drop policy if exists "public can submit booking requests" on public.booking_requests;
create policy "public can submit booking requests"
on public.booking_requests for insert to anon, authenticated
with check (status = 'new' and admin_notes is null and consent = true);

revoke all on public.booking_requests from anon, authenticated;
grant insert(
  booking_reference,name,phone,email,request_type,service,selected_services,property_type,
  location,address,latitude,longitude,location_method,urgency,preferred_time,description,
  preferred_date,estimate_low,estimate_high,location_fee,route_distance_km,estimate_label,
  photo_paths,pillar,source_page,campaign_params,channel,consent,consent_at,request_payload,estimator_result
) on public.booking_requests to anon, authenticated;
grant select,update on public.booking_requests to authenticated;
grant select on public.rill_admins to authenticated;
