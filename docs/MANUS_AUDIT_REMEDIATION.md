# RILL website — Manus audit remediation record

Updated: 28 December 2026  
Reference: Manus “RILL Website — Full Audit.pdf” (28 December 2026)  
Repository: https://github.com/ienochbaah/rill-website  
Published site: https://ienochbaah.github.io/rill-website/

## Work completed in this remediation pass

- Replaced repeated generic meta descriptions with route-specific descriptions generated from each page topic.
- Marked utility pages noindex and removed thank-you, search and sitemap pages from the XML sitemap and site search index.
- Added sitemap lastmod values.
- Added homepage Plumber and FAQPage structured data, Open Graph type and Twitter large-image metadata.
- Updated the social-sharing graphic wording to the current RILL slogan, “Making Properties Work.”
- Removed the low-resolution sprite from the visible homepage hero and selected-work presentation. A technical visual now fills the hero; project photos are intentionally withheld until genuine approved images are available.
- Removed the unverified founder portrait treatment.
- Removed the render-blocking CSS font import and moved font loading to document head with preconnect and display=swap.
- Improved service-area optgroup labels, mobile navigation tap targets and eyebrow-text contrast.
- Corrected request-type values before database insertion: plumbing booking → Book a service; customer feedback → Feedback; service complaint → Complaint; talent pool and apprenticeship applications → Career interest.
- Added actual Electrical/Cooling interest forms that submit Waitlist requests and preserve the division name. These divisions remain non-bookable.
- Connected form submission to the existing notification Edge Function using the generated booking reference; deployed rill-booking-notify version 2.
- Corrected RILL360 additional-kitchen copy to GH₵50 and removed repeated CCTV/deposit wording.
- Aligned About RILL and admin wording with the current positioning.

## Verification

- The live Supabase project is ACTIVE_HEALTHY.
- The live booking_requests table has RLS enabled.
- The database request_type constraint includes the canonical values used by the revised form mapping.
- Supabase security/performance/health checks report one warning: leaked-password protection is disabled.
- The notification Edge Function is ACTIVE at version 2 with verify_jwt=false, matching the existing public invocation design; the function checks administrator membership for status-update actions.
- GitHub Actions run 52355117895 passed npm test (25/25), npm run build, route validation, Pages artifact upload and Pages deployment. The deployed commit is e909d4f18ae6cd8de447ac7d44f2173375979e1b; GitHub reported the Pages environment URL as https://ienochbaah.github.io/rill-website/.

## Still blocking a full launch sign-off

1. No real end-to-end booking, photo-upload, admin-view and email-delivery test has been run against a controlled live request.
2. Resend environment configuration and actual email delivery remain unverified.
3. The current security advisor warning for leaked-password protection remains.
4. Rate limiting/CAPTCHA is not implemented.
5. The site still uses a github.io URL; a custom domain requires a domain owned/selected by RILL.
6. The social-sharing asset is still SVG rather than the recommended 1200×630 PNG/JPG.
7. favicon.ico and apple-touch-icon PNG are still missing.
8. Genuine approved high-resolution project/team photography is not present in the repository. The old low-resolution sprite is no longer shown in the homepage hero or portfolio presentation.
9. Priority service and Learning Centre pages still need substantial unique content expansion.
10. Service-specific schema, full local business details, analytics, response security headers, and device-level accessibility/performance QA remain outstanding.

## Readiness

The website's code build and GitHub Pages deployment are passing. The website is not yet approved for a full public operational launch because the live intake-to-admin workflow, email delivery, anti-abuse protections, genuine photo evidence, and several trust/SEO items remain unverified or incomplete.


A direct browser/HTTP visual check could not be completed from this inspection environment. The GitHub Pages deployment action itself reported success and the expected environment URL, but final visual confirmation should still be done in a normal browser on desktop and mobile.
