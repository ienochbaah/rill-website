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

## Private route-based travel adjustment
1. Deploy `supabase/functions/rill-travel-estimate` as a Supabase Edge Function.
2. Configure the private Kasoa Overhead pin using the server-side secret `RILL_ORIGIN_MAPS_URL` (paste the Google Maps short link privately into Supabase Edge Function secrets). The function follows the Google Maps redirect and extracts coordinates server-side. If redirect parsing is unsupported by Google, use `RILL_ORIGIN_LAT` and `RILL_ORIGIN_LNG` as the fallback. Never put the origin link or coordinates in website JavaScript.
3. The website sends customer GPS/map-pin coordinates to the function. The origin stays in Supabase secrets and is never returned to the browser.
   - Current operations use public transport. Leave `RILL_TRAVEL_MODE` unset (defaults to `public_transport`); the website will not automatically charge the future van schedule and RILL must confirm the actual public-transport fare.
   - Only when RILL has a service van in operation, set the Edge Function secret `RILL_TRAVEL_MODE` to `service_van` to activate the GH₵150 / 50 km schedule.
4. Future service-van schedule uses one-way road distance: first 5 km free, then a progressive charge scaled to GH₵150 at 50 km (rounded up to the next whole cedi). Reference points: 10 km GH₵17; 15 km GH₵34; 20 km GH₵50; 25 km GH₵67; 30 km GH₵84; 35 km GH₵100; 40 km GH₵117; 45 km GH₵134; 50 km GH₵150. The fee is added once to the combined multi-service estimate, not once per service. Beyond 50 km, the function returns the route distance but no automatic fee; RILL must review and confirm a custom travel charge and availability.
5. The function defaults to the public OSRM demo routing endpoint for development/pilot testing only. Before production, configure `RILL_ROUTE_BASE_URL` to a routing service you are entitled to use with appropriate reliability and usage limits. The demo endpoint has no production service guarantee. Set `RILL_ALLOWED_ORIGIN` to the exact production website origin (for example, `https://rillservices.com`) to restrict browser requests; leave it unset only during development.
6. The estimate is indicative. RILL confirms the final travel charge and availability before accepting the booking. If routing fails, the form requests manual confirmation rather than inventing a fee.
7. Requests without a GPS/map pin can still be submitted with a typed address; RILL confirms the travel adjustment manually.

## Admin access
1. Create the RILL administrator in Supabase Authentication.
2. Copy that user's UUID and add it to `public.rill_admins`:
   `insert into public.rill_admins(user_id) values ('USER-UUID');`
3. Authenticated RILL admins can read/update booking requests and manage service areas. Do not expose admin credentials in frontend code.

## Booking notifications and launch
A successful insert stores a request. It does not automatically send an email, SMS or WhatsApp notification. Configure a Supabase Database Webhook or Edge Function with a trusted notification provider before relying on immediate alerts. Create a secure authenticated admin dashboard before production use.

## Current implementation status
- Customer-first homepage, mobile navigation, booking page, service matching, service catalogue, multi-service estimate, FAQ and service-area directory are included.
- GPS capture and interactive map pin selection use browser geolocation and OpenStreetMap/Leaflet. GPS is optional; manual address entry remains available. Pinned locations can request a private server-side road-distance estimate.
- Service matching is catalogue-backed keyword/synonym matching. It is not an external generative-AI service and never creates a new service or price.
- Service prices remain indicative draft values. The location-based travel formula is provisional and requires owner approval and production routing-provider configuration before launch.
- Online booking is disabled until Supabase credentials are entered in `assets/rill-config.js`.
- Photo selection is not uploaded or saved in this build; do not promise photo attachments until storage and upload handling are added.
