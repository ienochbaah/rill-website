# RILL booking backend

## Connect the website
1. Create or open the RILL Supabase project.
2. In Project Settings → API, copy the Project URL and public anon/publishable key.
3. Run `schema.sql` in the Supabase SQL Editor.
4. Add the values to `assets/rill-config.js`:
   - `supabaseUrl`: Project URL
   - `supabaseAnonKey`: public anon/publishable key
5. Never put a `service_role` key in the website.
6. Test a booking from the live website and confirm a row appears in `public.booking_requests`.

## Admin access
1. Create the RILL administrator in Supabase Authentication.
2. Copy that user's UUID and add it to `public.rill_admins`:
   `insert into public.rill_admins(user_id) values ('USER-UUID');`
3. The schema allows authenticated RILL admins to read and update booking requests. Do not expose admin credentials in frontend code.

## What the current website does
- When the public Supabase URL and key are present, the booking form submits directly to `public.booking_requests`.
- If the project credentials are not configured, the existing WhatsApp request flow remains available.
- The website does not contain a service-role key.

## Important launch note
A successful database insert stores the request; it does not automatically send an email, SMS or WhatsApp notification. Configure a Supabase Database Webhook/Edge Function or another trusted notification service to alert RILL when a new row is inserted. Also create a secure admin interface before relying on the dashboard workflow.

Current pricing guide rates are provisional and must be approved before the site is made indexable.
