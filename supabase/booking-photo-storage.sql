-- Run this once in Supabase SQL Editor to enable secure customer booking photos.
alter table public.booking_requests add column if not exists photo_paths text[] not null default '{}';

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('booking-photos','booking-photos',false,8388608,array['image/jpeg','image/png','image/webp','image/heic','image/heif','image/avif','image/gif'])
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
