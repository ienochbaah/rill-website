# Data model and Supabase mapping

## Existing live objects
- `public.booking_requests`: existing booking intake, status and estimate fields. Reused and extended by `20261225010000_rill_v2_intake_fields.sql` with reference, pillar, source, consent, campaign, request payload and estimator JSON.
- `public.rill_admins`: existing authenticated admin allow-list, preserved.
- `public.rill_service_areas`: existing editable area directory, preserved. Launch area/zone data is currently in `site/config.mjs`; database sync/verification is still needed.
- `booking-photos`: private storage bucket, 8 MiB limit, image MIME allow-list, preserved.
- `rill-booking-notify` and `rill-travel-estimate`: active Edge Functions retained pending hardening and integration.

## Intake mapping
Bookings, repair/project enquiries, RILL360, partners, careers, feedback, complaints and Ask-a-Plumber can map to `booking_requests` using request_type, pillar, source_page, request_payload, estimator_result and consent. Photo paths reference private `booking-photos` objects. This unified model is transitional; dedicated tables can be introduced when operational workflows require them.

## Security model
RLS enabled. Anonymous users can insert new requests with consent and no admin notes; they cannot select customer rows. Authenticated admins are gated by `rill_admins`. Storage remains private; admin-only object reads. Never expose service-role credentials in browser code. Public publishable key is not a secret.
