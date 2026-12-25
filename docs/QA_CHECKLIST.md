# QA checklist

## Automated checks observed
- [x] Shared pricing engine extracted to `site/pricing.mjs` and used by the browser estimator.
- [x] Node acceptance tests added for all six required pricing examples, two-visit travel multiplication, extra kitchen calculation, unlisted areas and over-50-km custom quotation.
- [x] Estimator captures multiple current-issue selections in the structured request payload.
- [ ] Latest workflow must confirm the new pricing tests and module build before treating them as passed.
- [x] GitHub Actions production static build completed successfully on the PR branch (Node 20; 82 routes at the successful run; route count increased by two afterwards and the latest run is pending).
- [x] Build output validation passed for homepage, booking, repairs, projects, RILL360, Learning Centre, Careers, 404, sitemap and robots.
- [x] Supabase migration applied and new metadata columns confirmed in the live schema.
- [x] RLS remains enabled on `public.booking_requests`.
- [x] Anonymous role has no SELECT privilege; column-level INSERT privileges exist for intake fields.
- [x] Anonymous INSERT policy was exercised inside a transaction and rolled back; no test customer record was retained.
- [x] Existing private `booking-photos` bucket and admin-only SELECT policy were verified.
- [x] Supabase security/performance/health advisor query completed; one warning remains: leaked-password protection is disabled.

## Additional implementation in this branch
- Shared estimator calculation is in `site/pricing.mjs`; browser estimator imports the same module.
- Acceptance tests cover all six supplied examples, two scheduled visits per month, additional kitchen pricing, unlisted areas and over-50-km custom quotation.
- Booking form now captures project stage, property counts, fixtures, desired start, access and decision-maker details.
- RILL360 estimator includes selectable issue categories and stores all selected values in the request payload.
- Added structured partner, feedback, complaint, Ask a Plumber, talent-pool and apprenticeship forms using the existing Supabase intake table.
- Added a project point counter, fixture checklist and downloadable calendar reminder.
- Division detail pages now read availability from central configuration and prefill Electrical/Cooling interest in the booking form.

## Still required before launch
- [ ] Final production build after the latest commit and route-count check.
- [ ] Lint/type-check (no framework/type system configured).
- [ ] Broken internal-link crawler and route existence audit.
- [ ] Mobile and desktop visual inspection on actual devices.
- [ ] Keyboard navigation, focus states and screen-reader review.
- [ ] Full booking form validation and live Supabase insert with a controlled test record.
- [ ] Photo upload test and signed URL access test from the admin dashboard.
- [ ] Verify admin authentication and role-based access with real administrator accounts.
- [ ] Booking reference, customer status lookup and rate-limiting tests; status lookup is not implemented/enabled.
- [ ] Estimator acceptance cases: homeowner 3 washrooms + kitchen East Legon GHS 500 one-off; estate 8 units Weija GHS 1,050/month; commercial 5 washrooms Dansoman GHS 1,000/month; high-use school 7–10 Madina fortnightly GHS 2,100/month; estate partner 40 Spintex weekly GHS 5,100/month; salon 2 washrooms Kasoa GHS 450/month.
- [ ] More than 50 km custom quotation; not-listed area requires zone confirmation.
- [ ] Search synonym tests: WC/toilet, choke/blockage, tap/faucet, polytank/tank, cistern/flush tank, first fix/rough-in, second fix/finishing.
- [ ] Structured data validation, canonical URL and share image checks.
- [ ] Performance and low-data review.
- [ ] Confirm no restricted or superseded offer language appears in generated public pages.

Do not mark a test complete without an observed result. A blocked test is not a pass.
