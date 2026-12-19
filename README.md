# Amberwood Inn

Amberwood Inn uses Next.js 16 App Router with React 19, TypeScript, Tailwind, Motion, Supabase and Resend. The public site presents the supplied hotel photographs. The administration portal manages published accommodation, availability, reservations, enquiry messages, media and content.

## Windows setup

Use Node.js 22.x and PowerShell.

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run images
npm.cmd run dev
```

Open http://localhost:3000. Use `npm` in shells where the npm PowerShell shim is enabled. The app can render property imagery before Supabase setup. Online enquiries and administration require configured services.

## Supabase

Use a dedicated staging project first. Apply the migrations in `supabase/migrations` in filename order with the Supabase CLI or SQL editor. The first migration creates the hotel settings row and `hotel-media` bucket with RLS. The development seed is optional and the example room starts unpublished. Never apply the seed to production.

Set the project URL, publishable API key and server-only secret key in `.env.local`. Set `NEXT_PUBLIC_SITE_URL` to the deployment origin. The secret is used for server-validated public enquiries, email logs and administrator-only role management. Keep it out of client builds and analytics. Existing PostgreSQL credentials alone do not enable the Supabase API integrations. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

Disable public signup under Supabase Authentication. Create or invite the initial user in the Auth dashboard. In the SQL editor, assign the confirmed user ID to `profiles`.

```sql
insert into public.profiles(id, role)
values ('REPLACE-WITH-AUTH-USER-UUID', 'admin');
```

Set the Auth Site URL and allow the exact local and deployed `/auth/recovery` URLs. For a recovery template using a token hash, link to `{{ .SiteURL }}/auth/recovery?token_hash={{ .TokenHash }}`. Additional confirmed Auth accounts can be assigned from **Users** by UUID. Preserve at least one verified administrator.

## Content and operations

Start with **Settings** and **Notifications**. Add verified amenities and room categories, assign real inventory, configure prices, and publish each room after review. Prices use minor units and taxes use basis points. For example, INR 4,500 is 450000 and 12% is 1200. Date ranges end exclusively. Friday and Saturday nights use weekend rates. Overrides take priority over seasonal, weekend and base prices. Pending enquiries leave inventory available. Confirmed stays, checked-in stays through their recorded checkout date and maintenance blocks consume inventory.

Use **Content** and **Pages & policies** to set public copy. Dining and experiences require published content. Only publish genuine testimonials. Enter international WhatsApp digits including the country code, for example the property’s confirmed +91 number. Opening WhatsApp prepares a message, which the guest sends themselves.

To enable email, verify a sending domain in Resend, set `RESEND_API_KEY` and `EMAIL_FROM`, and configure the hotel's notification email in the portal. Reservation and contact records persist independently of delivery. Failed reservation deliveries appear in the reservation detail for administrators. Turnstile is optional. Configure both keys together and authorize the deployment hostname. [Resend send API](https://resend.com/docs/api-reference/emails/send-email) · [Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

## Media

`npm.cmd run images` reads the approved photo list and updates WebP derivatives without changing originals. The manifest records asset decisions. After obtaining publication approval, use the import command with the chosen Supabase project credentials. Use `--publish-gallery` to publish approved gallery records. Without that option, the command creates unpublished library records.

```powershell
npm.cmd run media:import
npm.cmd run media:import -- --publish-gallery
```

The admin media upload supports JPEG, PNG and WebP, up to 3.8 MB aggregate per submission to fit Vercel's request limit. Upload larger batches in smaller groups. Supabase's public bucket serves published property imagery and authorized administrators can manage it. Use private storage for anything confidential. Follow foreign-key references before deleting assets. Inventory or reservation records do not belong in Storage. If object deletion fails after a library record is removed, reconcile only confirmed orphans during maintenance.

## Verification

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
$env:PLAYWRIGHT_BROWSERS_PATH='0'
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run db:types
```

Default tests include an embedded PostgreSQL schema and RLS harness. Specify `TEST_DATABASE_URL` for the two-connection inventory test. Use a disposable PostgreSQL/Supabase database with the migrations applied. To run configured browser coverage, export `E2E_SUPABASE=1`, the three Supabase API variables, `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD`. The test creates visible fixture records and changes bookings. Use a disposable project. Use Resend test credentials or omit Resend in test environments. Screenshots are saved under `artifacts`.

## Vercel, DNS and backups

Import the repository root into Vercel. Keep the Next.js output directory automatic. The project selects Node.js 22.x, installs with `npm ci` and runs `npm run build`. Include `data/media.json` and `public/images` in the repository. The original photos under `data/images` are unnecessary for deployment.

1. In Project Settings → Environment Variables, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and the server-only `SUPABASE_SECRET_KEY` separately for Preview and Production. Use a dedicated staging Supabase project for Preview. Do not upload the local .env file or PostgreSQL password. Builds never migrate or seed the database.
2. Enable Vercel system environment variables. Leave `NEXT_PUBLIC_SITE_URL` unset for automatic preview URLs. Production defaults to the Vercel production hostname. For a custom domain, configure DNS using the records Vercel supplies and set the Production override to the full HTTPS origin. Never copy the localhost example into Vercel.
3. Configure Supabase Auth Site URL and the exact `/auth/recovery` callback for each environment. For a stable preview callback, use a branch domain and set its matching Preview origin. Configure optional email and Turnstile variables as described above.
4. Deploy Preview first. Check the homepage, sitemap, admin login, media library and enquiries against staging. Rebuild after changing environment variables. Verify HTTPS and recovery links on the final domain.

Schedule regular database backups appropriate to the project plan and verify restoration into a disposable project. Back up Storage objects separately from PostgreSQL. Document retention and access procedures for guest data before accepting live enquiries.

## Launch checklist

Confirm actual room categories, pricing, inventory, amenities, hotel address, contact numbers, email, check-in/out times, policies and image rights. Configure the approved logo, maps and social links where available. Verify both administrator roles, an enquiry, offline booking, cancellation, delivery retry and concurrent capacity handling in staging. Production deployment is a separate step requiring authorization.

The system tracks local inventory and enquiry status. It includes no payment processing or OTA synchronization. Live services require credentials and content approvals. See PROGRESS.md for test results and remaining limitations.


## Search deployment

Set NEXT_PUBLIC_SITE_URL to the final HTTPS domain for production. Redirect alternate domains to that host. For optional Google Search Console HTML tag verification set GOOGLE_SITE_VERIFICATION to the token value and rebuild. Preview deployments are excluded from indexing. After launch verify the production property, inspect the homepage and an actual room detail page, and submit /sitemap.xml. Check /robots.txt and the canonical tags on the deployed domain before requesting indexing.
