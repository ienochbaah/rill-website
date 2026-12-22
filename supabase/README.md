# RILL booking backend

## Connect the website
1. Create or open the RILL Supabase project.
2. In Project Settings → API, copy the Project URL and public anon/publishable key.
3. Run the complete `schema.sql` in the Supabase SQL Editor.
4. Add the values to `assets/rill-config.js`:
   - `supabaseUrl`: Project URL
   - `supabaseAnonKey`: public anon/publishable key
5. Never put a `service_role` key in the website.
6. Submit a test booking and confirm a row appears in `public.booking_requests`.

## Service areas
The `rill_service_areas` table is the intended single source of truth for the service-area directory and travel-fee matrix. The seed contains only the 19 names already present in the earlier site draft. Their broad group labels are for website navigation only; coverage status and travel fees are provisional and must be checked by RILL. Add the remaining verified communities through an admin-only workflow before advertising a 160-area directory. Do not bulk-add guessed communities or publish unapproved travel fees.

## Admin access
1. Create the RILL administrator in Supabase Authentication.
2. Copy that user's UUID and add it to `public.rill_admins`:
   `insert into public.rill_admins(user_id) values ('USER-UUID');`
3. Authenticated RILL admins can read/update booking requests and manage service areas. Do not expose admin credentials in frontend code.

## Booking notifications and launch
A successful insert stores a request. It does not automatically send an email, SMS or WhatsApp notification. Configure a Supabase Database Webhook or Edge Function with a trusted notification provider before relying on immediate alerts. Create a secure authenticated admin dashboard before production use.

## Current implementation status
- Customer-first homepage, mobile navigation, booking page, service matching, service catalogue, multi-service estimate, FAQ and service-area directory are included.
- GPS capture and interactive map pin selection use browser geolocation and OpenStreetMap/Leaflet. GPS is optional; manual address entry remains available.
- Service matching is catalogue-backed keyword/synonym matching. It is not an external generative-AI service and never creates a new service or price.
- Travel figures and service prices are indicative draft values. Location fees should be verified and moved to the Supabase area matrix before launch.
- Online booking is disabled until Supabase credentials are entered in `assets/rill-config.js`.
- Photo selection is not uploaded or saved in this build; do not promise photo attachments until storage and upload handling are added.
