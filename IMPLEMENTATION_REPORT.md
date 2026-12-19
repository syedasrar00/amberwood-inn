# Amberwood Inn implementation report

## Application

The public App Router renders the homepage, About, Rooms & Suites, room detail, Amenities, Gallery, Experiences, Dining, Contact, Reservation, reservation receipt, Privacy Policy, Booking Terms and Cancellation Policy. Published data drives room categories and managed pages. Availability and pricing are calculated in PostgreSQL. Optional content appears when published. Unpublished development inventory stays out of public pages.

The administration portal includes login and recovery, an overview with actual database aggregates, room creation and editing, pricing, availability, reservation listings and detail, offline bookings, media, amenities, gallery, home and policy content, dining, experiences, testimonials, FAQs, contact enquiries, hotel settings, user roles and audit records. Reservation records include the original quote, subsequent quote revisions, internal notes, status history and email attempts. The CSV endpoint filters the export and escapes spreadsheet formulas.

## Data and security

Eight SQL migrations cover profiles and roles, public and operational hotel settings, accommodation, rates, inventory blocks, guest reservations and notes, audit and notification logs, content publication, media records, and Storage policies. Transactions and room-category locks coordinate confirmation and recorded inventory changes. Pending enquiries leave inventory available. Check-out dates are exclusive. Currency amounts are stored in minor units, with a hotel-local date boundary and a dated nightly breakdown. Historical quotes remain available after a reservation revision.

The server validates guest and admin mutations. Anonymous clients can read published content under database policies. Credentials, guest details and private configuration remain on restricted routes and server modules. The app uses Supabase SSR cookies, a protected team layout, role-aware SQL functions, persistent enquiry throttling, honeypot and optional Turnstile checks. Public rich text is rendered as plain escaped text. Uploads verify dimensions, format and size, and referenced media is protected from library deletion.

## Photographs

I reviewed eleven supplied 720 × 1280 portrait photographs and optimized eight as WebP with thumbnails. The exterior and garden lead the design. The staircase, traditional seating, amber and beige rooms, gate signage and one winter image complete the selection. See [IMAGE_MANIFEST.md](IMAGE_MANIFEST.md) for source names, crops and alt text. [IMAGE_CREDITS.md](IMAGE_CREDITS.md) records their provenance.

## Verification and launch

Lint, strict type checking and the production build passed. Twelve Vitest cases passed, including a two-connection PostgreSQL test that rejected a second confirmation for the last room. Eight Playwright tests passed on the production build and the credential-dependent workflow was skipped. The browser checks covered six viewport widths, reduced motion, mobile navigation, gallery keyboard controls and redirection from protected pages. See [PROGRESS.md](PROGRESS.md) for Lighthouse results and test scope.

- Screenshots in [desktop](artifacts/home-1440.png) and [mobile](artifacts/home-390.png) sizes.
- Lighthouse reports for [desktop](artifacts/lighthouse-desktop.json) and [mobile](artifacts/lighthouse-mobile.json).
- [README.md](README.md) for PowerShell setup, Supabase migration and authentication steps, media import and Vercel deployment.

Launch still requires a configured staging Supabase project and administrator credentials for the full browser workflow. Supply a verified Resend sender to test email delivery, configure the hotel’s WhatsApp number, and approve room classifications, prices, inventory, property information, policies and image rights. The provided Supabase project was left untouched and no production deployment took place.

