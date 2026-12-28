# QA checklist

## Automated checks observed
- [x] Shared pricing engine extracted to `site/pricing.mjs` and used by the browser estimator.
- [x] Node acceptance tests added for all six revised pricing examples with the flat GH₵80-per-visit travel allowance, extra kitchen calculation, unlisted areas and over-50-km custom quotation.
- [x] Estimator captures multiple current-issue selections in the structured request payload.
- [x] Latest tested build includes the shared pricing module and estimator test suite.
- [x] GitHub Actions production static build completed successfully on the PR branch (Node 20; 81 static routes).
- [x] Build output validation passed for homepage, booking, repairs, projects, RILL360, Learning Centre, Careers, 404, sitemap and robots.
- [x] Supabase migration applied and new metadata columns confirmed in the live schema.
- [x] RLS remains enabled on `public.booking_requests`.
- [x] Anonymous role has no SELECT privilege; column-level INSERT privileges exist for intake fields.
- [x] Anonymous INSERT policy was exercised inside a transaction and rolled back; no test customer record was retained.
- [x] Existing private `booking-photos` bucket and admin-only SELECT policy were verified.
- [x] Supabase security/performance/health advisor query completed; one warning remains: leaked-password protection is disabled.

## Additional implementation in this branch
- Shared estimator calculation is in `site/pricing.mjs`; browser estimator imports the same module.
- Acceptance tests cover all six agreed pricing examples, one flat travel allowance per scheduled visit, additional kitchen pricing, unlisted areas and over-50-km custom quotation.
- Booking form now captures project stage, property counts, fixtures, desired start, access and decision-maker details.
- RILL360 estimator includes selectable issue categories and stores all selected values in the request payload.
- Added structured partner, feedback, complaint, Ask a Plumber, talent-pool and apprenticeship forms using the existing Supabase intake table.
- Added a project point counter, fixture checklist and downloadable calendar reminder.
- Division detail pages now read availability from central configuration and prefill Electrical/Cooling interest in the booking form.

## Still required before launch
- [x] Production build on PR branch: 81 static routes generated successfully (25 Dec 2026).
- [ ] Lint/type-check (no framework/type system configured).
- [ ] Broken internal-link crawler and route existence audit.
- [ ] Mobile and desktop visual inspection on actual devices.
- [ ] Keyboard navigation, focus states and screen-reader review.
- [ ] Full booking form validation and live Supabase insert with a controlled test record.
- [ ] Photo upload test and signed URL access test from the admin dashboard.
- [ ] Verify admin authentication and role-based access with real administrator accounts.
- [ ] Booking reference, customer status lookup and rate-limiting tests; status lookup is not implemented/enabled.
- [x] Estimator acceptance tests: all six required examples passed in automated Node tests; extra-kitchen, custom-area and two-visit travel tests also passed (10 tests total).
- [x] More than 50 km returns custom quotation; unlisted areas submit for RILL coverage confirmation without a false final price.
- [ ] Search synonym tests: WC/toilet, choke/blockage, tap/faucet, polytank/tank, cistern/flush tank, first fix/rough-in, second fix/finishing.
- [ ] Structured data validation, canonical URL and share image checks.
- [ ] Performance and low-data review.
- [ ] Confirm no restricted or superseded offer language appears in generated public pages.

Do not mark a test complete without an observed result. A blocked test is not a pass.


## Manus independent website audit remediation — 28 Dec 2026
- [x] Generated page-specific meta descriptions for every static route rather than reusing seven repeated descriptions.
- [x] Added noindex,follow to thank-you, search, sitemap and 404 pages; excluded these utility pages from sitemap and site search.
- [x] Added sitemap lastmod values.
- [x] Added homepage Plumber structured data and FAQPage structured data; added Open Graph type and Twitter large-image metadata.
- [x] Replaced the outdated social-sharing slogan with “Making Properties Work.”
- [x] Removed the low-resolution sprite from the visible homepage hero and selected-work gallery; replaced it with a non-photographic technical visual until genuine approved project photos are available.
- [x] Removed the unverified founder portrait sprite from the About page.
- [x] Removed CSS Google Fonts @import; added font preconnect and a stylesheet link with display=swap.
- [x] Replaced repeated service-area optgroup labels with named zones.
- [x] Normalised booking, feedback, complaint and career request types to values permitted by the live database constraint; added unit tests for all mapped request types.
- [x] Added Electrical and Cooling interest forms that submit Waitlist requests with the division recorded; they remain unavailable for booking.
- [x] Wired customer form submissions to call the RILL booking notification Edge Function by high-entropy booking reference; deployed function version 2.
- [x] Improved base eyebrow-text contrast and mobile navigation tap-target sizes.
- [x] Aligned About RILL and admin footer language with “Making Properties Work.”
- [x] Latest GitHub Actions run passed all 25 automated tests, static build, route validation, artifact upload and GitHub Pages deployment (run 52355117895; deployed commit e909d4f18ae6cd8de447ac7d44f2173375979e1b).
- [ ] Live end-to-end booking insert and photo upload test using a controlled test record.
- [ ] Verify Resend secrets, admin alert delivery and customer acknowledgement delivery with a real controlled test.
- [ ] Verify administrator sign-in, request status updates and signed photo access with the intended administrator account.
- [ ] Add server-side rate limiting and CAPTCHA/Turnstile protection.
- [ ] Enable Supabase leaked-password protection (current security advisor warning).
- [ ] Add favicon.ico and a 180px apple-touch-icon PNG.
- [ ] Replace SVG social-sharing graphic with a 1200×630 PNG/JPG for broad WhatsApp/social compatibility.
- [ ] Supply and publish genuine, approved high-resolution project/team photographs; no fabricated portfolio imagery is used.
- [ ] Expand priority service pages and selected Learning Centre guides with original, service-specific content and FAQs.
- [ ] Add service-specific structured data and complete local business details only when verified address/opening-hours information is available.
- [ ] Connect a custom domain and update canonical, sitemap and structured-data URLs after the domain is owned and configured.
- [ ] Add privacy-respecting analytics and conversion event tracking after privacy notice review.
- [ ] Add response security headers (CSP, Referrer-Policy, frame protections, Permissions-Policy) via a hosting layer that supports response headers; GitHub Pages alone does not provide custom response-header configuration.
- [ ] Run Lighthouse/PageSpeed on a real mobile profile, plus full keyboard, screen-reader, link and visual QA on actual devices.
