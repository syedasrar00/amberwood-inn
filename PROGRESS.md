# Progress

1. Inspected the existing repository, reference homepage, and all eleven portrait photographs.
2. Selected a daytime exterior, garden, interiors, room photography, signage, and one winter image. Original files remain intact.
3. Initialized Next.js 16.5.1, strict TypeScript, Tailwind, local fonts through next/font, Motion, and npm tooling.
4. Added eight migrations, generated TypeScript database types, configured media storage policies, and added an unpublished development fixture.
5. Implemented email/password login, session refresh, logout, password recovery, and separate administrator and staff permissions.
6. Implemented the public hotel pages, editorial photography, room filters, gallery, and route metadata.
7. Connected server-side quotes, enquiries, inventory, WhatsApp links, and optional email and Turnstile.
8. Implemented the overview, room management, pricing, daily inventory, maintenance blocks, offline bookings, reservation revisions, status changes and CSV export.
9. Implemented structured content editors and media upload, alt text, ordering, crop control and deletion safeguards.
10. Exercised the homepage at 360, 390, 768, 1024, 1440 and 1920 pixels. Reviewed the mobile and desktop screenshots.
11. Verified PostgreSQL pricing, RLS, role boundaries, room creation, inventory, historical quotes, idempotency, and simultaneous confirmations. Verified validation, safe CSV, WhatsApp URL encoding and failed email handling.
12. Documented Windows setup, Supabase, media import, Auth, email, deployment, backups and launch approvals.

## Verification

The local PostgreSQL suite passed twelve tests, including a two-connection race for the final unit of room inventory. One confirmation succeeded and the competing request failed with insufficient inventory. Browser tests for the connected Supabase project require a staging secret key and staging administrator credentials. They are gated separately.

Lighthouse measured the credential-free production homepage on localhost. These results apply to the tested homepage and do not represent individual route or live hosting scores.

| Profile | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 93 | 100 | 100 | 100 |
| Desktop | 99 | 100 | 100 | 100 |

## Launch dependencies and limitations

- A configured staging Supabase project is required to verify managed Auth, Storage, password recovery and the configured browser workflow. Resend delivery and optional Turnstile require their respective keys and domain configuration.
- Confirm the hotel's room categories, real prices and inventory, property details, approved imagery, operational contact points and published policies before accepting enquiries. Draft development rooms remain unpublished.
- Availability is maintained from entries recorded by hotel staff. Weekend pricing applies to Friday and Saturday nights. Admin media uploads have a 3.8 MB aggregate request cap, and versioned media replacement uses a newly uploaded image.
- Team accounts are created and invited in Supabase Auth. The portal assigns an administrator or staff role to a confirmed Auth user ID.
- Production deployment and changes to the provided Supabase project were outside the authorized implementation work.

## Reference-led design update

Reviewed the Hotel Heevan homepage, reservation, room detail, dining, experiences and contact pages. Applied Amberwood's own editorial layouts with an immersive homepage carousel, photographic page mastheads, guest form panels and alternating content stories. The mobile hero keeps the photographs and manual controls in the same visual composition. Dining and experiences still appear when approved content is published.

## 2026-12-19 Website administration

Grouped responsive navigation, dashboard shortcuts, forms, publication badges, homepage layout and custom stories, drafts and deletion, inline approved image uploads, custom pages, editable page headers and sitemap. Fixed dining navigation. See ADMIN_GUIDE.md for usage, research and priorities.
Added supabase/migrations/202612190001_editor.sql for database validation. Existing admin RLS retained. Migration tested locally only. No deployment, production writes or source photograph changes.
Lint and isolated production build including TypeScript passed. Vitest passed 14 including local PGlite role and constraint tests, skipped disposable database concurrency. Public Playwright passed 11 against an isolated local build. No signed-in admin browser or live Storage test because no confirmed disposable Supabase target was available. Rebuild with deployment environment before release.

## Homepage booking panel and guest design review

Paired the leading hero and enquiry form in a viewport-sized grid. Preserved independent admin placement. Improved mobile date controls, guest panels, focus outlines, anchor offsets and narrow page headings. Verified local fallback content in Chromium across ten viewport sizes from 320x568 to 1920x1080. Panel bottom gap was 10px on phones/tablets and 16px on desktop. Checked contact, reservation, gallery, rooms, about and amenities for overflow at 360 and 1024px. Lint, isolated production build and 12 public browser tests passed. Live Supabase content, signed-in pages and real device browsers were not tested.

## Guest then administrator walkthrough, 19 December 2026

Interactive Chromium on localhost:3000 with configured Supabase. Guest carousel, date and occupancy handoff, room list, mobile menu, gallery category and dialog, about, amenities, privacy and contact validation exercised. Only room is a development draft. No public categories, quote or reservation submission available. Contact page offered the form without published direct contact details.
Signed in and opened all 21 admin navigation destinations. Checked room search, edit and creation fields, empty form rejection, cover and gallery controls, 14-day availability, homepage ordering and visibility then discard, Welcome editor prefill, mobile navigation, hero input and missing upload validation. Media library empty. Fresh unauthenticated browser redirected from layout and rooms to login. Closed test browser without invoking global sign-out.
No disposable project confirmed. No publication, content saves, real uploads, messages, bookings, role changes or notification tests. No hotel data changed.

## Follow-up fixes after manual testing

Added a validated availability request when no room categories are public, retaining homepage dates and counts and using contact enquiries without reserving inventory. Added rooms and footer contact links, dashboard setup checks, unresolved message count and individual registration of existing website photos from the approved manifest.
Lint, TypeScript, isolated build, 15 local tests and 13 public browser checks passed. Verified successful form submission and payload with a local mock Supabase endpoint. Skipped live database mutations, concurrency test, actual delivery, authenticated photo registration and deployment. No development room or unverified hotel details were published. Real inventory, rates, contact details and optional content require hotel verification.

## Vercel deployment configuration
Added Next.js preset, npm ci, Node 22.x, CLI exclusions, origin fallback and admin photo tracing. Updated README. Lint and local production build passed. Verified simulated preview and production origins in separate processes and all eight approved images in the media function trace. No hosted deployment, remote configuration changes or live tests.

## Resend verification
The application mail helper used the configured sender and live Resend API with the provider's simulated delivery address. Resend reported delivered. Captured the log in memory only. Read-only settings check found no hotel notification recipient. No guest or staff email, production database write or real inbox test. Three email unit tests passed.

## Guest browser email test
Used mobile Chromium to submit homepage dates, occupancy and requests through both the availability form and a sample room enquiry. Local simulated Supabase data, rate checks, quote, recipient and receipt. Live Resend reported delivered to its simulator for contact, new-reservation and acknowledgement. No hotel data changes or real inbox delivery.

## Authorized hotel notification check
Configured the requested private notification recipient. Submitted one labeled contact enquiry AW-191226 through the mobile browser. Verified guest confirmation, stored enquiry, sent log and Resend delivered event to the intended address. Inbox placement unverified. No reservation created.

## Admin preview and placeholder photos

Uploaded five stock photos through the signed-in Media form, then created ten unpublished editorial and room drafts through the respective editors. No published entries modified. The sample room has zero inventory. Media files reside in the public Storage bucket and are labeled Sample only. Use Website preview to edit or remove individual samples, then Media to delete unused photos. Replace stock images and verify all details before publishing. The existing development-room was already published without a cover when checked.
Reproduced an optimizer rejection of the Supabase host and verified that direct WebP rendering fixes it. Confirmed all five uploads decode after refresh, all ten draft images render in the mobile preview, and the hero thumbnail, editor and pre-upload preview work. No samples visible on home, rooms, gallery or contact. Standard build passed, 17 tests passed, disposable concurrency skipped. Lint had four unrelated warnings in .github/modernize. No deployment or deletion test.
