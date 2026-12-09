# SK.dev — Sudhir Kumar J

## Local preview

Run these commands from the project folder with Node.js 22 or newer and npm.

```powershell
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open [Home](http://localhost:3000/) or [Projects](http://localhost:3000/projects). Press Ctrl+C in the terminal that started the server to stop it. The development server binds to loopback.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Profile, selected work, services, about, technology, process, FAQ and contact |
| `/projects` | Filterable completed work and website samples |
| `/projects/[slug]` | Case studies, desktop and mobile captures, and relevant links |
| `/samples/[slug]` | Three independent fictional demonstration sites |
| `/contact` | Project enquiry form |
| `/api/contact` | Server-side validation, Supabase storage and optional email notifications |
| `/admin` | Membership-restricted enquiry dashboard |

## Portfolio content

- Update identity, services, availability and verified contact or social links in `src/config/site.ts`. Empty settings stay out of the interface.
- Put the owner’s portrait in `public/images/profile/` and set `site.portrait` to its public path, alt text, and original width and height. The SK monogram is used by default.
- Add completed work or screenshot-only samples to the registry in `src/data/projects.ts`. Supply a unique slug, accurate status and claims, and local screenshots with alt text and intrinsic dimensions. Add `liveUrl` or `sourceUrl` only for verified public links. Use `featured: true` to include the project in the home selection. A new interactive local sample also needs a demo component and a slug mapping in `src/data/samples.ts`.


## Enquiries and private admin setup

On the configured Windows checkout, set your administrator password from an interactive terminal in the project folder. The command prompts twice without displaying the password. Then sign in at [Admin](http://localhost:3000/admin).

```powershell
node --env-file=.env.local scripts/set-admin-password.mjs
```

For a fresh Supabase project, complete the initial setup below first.

1. Open your Supabase project and run [the enquiry migration](supabase/migrations/20261208000100_portfolio_enquiries.sql) in the SQL Editor. Keep the Data API enabled for the public schema. The migration grants public visitors no table permissions.
2. In Supabase Authentication, enable the Email provider and disable new user signups and anonymous sign-ins. In **Authentication → Users → Add user → Create new user**, create `sudhirkumarjpml@gmail.com` with a password you control. Confirm the account after verifying that you own that mailbox.
3. Run the following in the SQL Editor to authorize that confirmed Supabase user. The final query should return the administrator’s UID. Removing the matching row from `public.enquiry_administrators` revokes dashboard data access.

   ```sql
   insert into public.enquiry_administrators (user_id)
   select id from auth.users
   where lower(email) = 'sudhirkumarjpml@gmail.com'
     and email_confirmed_at is not null
   on conflict do nothing;

   select a.user_id
   from public.enquiry_administrators a
   join auth.users u on u.id = a.user_id
   where lower(u.email) = 'sudhirkumarjpml@gmail.com';
   ```

4. Copy `.env.example` to `.env.local` with `Copy-Item .env.example .env.local`. Enter the project URL, publishable key and secret key from Supabase. Keep the secret key server-side and keep `.env.local` out of version control. Legacy projects can use `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` in place of the corresponding newer keys. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)
5. Restart the server. Check [Contact](http://localhost:3000/contact), then sign in at [Admin](http://localhost:3000/admin) with the account from step 2. Submit a sample enquiry and confirm it appears in the private inbox.

| Setting | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL from the project’s Connect panel. |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase user authentication and RLS-scoped admin queries. |
| `SUPABASE_SECRET_KEY` | Server-only key for the validated enquiry submission endpoint. |
| `CONTACT_CLIENT_IP_HEADER` | Optional header that a trusted reverse proxy overwrites with one verified client IP. Leave blank for localhost or a server directly exposed without such a proxy. |
| `RESEND_API_KEY` | Optional Resend sending key. |
| `CONTACT_FROM` | Optional verified Resend sender address, such as `SK.dev <portfolio@your-verified-domain.example>`. |
| `SITE_URL` | Public origin if configured later. Leave blank for this local review. |

The database limits accepted submissions to five per ten-minute bucket for each trusted client IP. Without a trusted IP header, it applies the same limit to a shared bucket. Public submissions require validation and consent, and volume is limited independently of email delivery. Demo site forms continue to keep data local.

### Optional email notifications

Verify a domain or subdomain you control in Resend using the DNS records from its dashboard. In Vercel Production, set a sending API key as the secret `RESEND_API_KEY` and a matching sender such as `SK.dev <portfolio@your-domain.example>` as `CONTACT_FROM`. Keep `SITE_URL` set to the public portfolio URL so the email can link to the private admin dashboard. New enquiries are saved in Supabase before Resend is called. Each email includes the submitted details, submission time, and the client’s email as Reply-To. Provider failure leaves the enquiry available in the inbox. [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction)

## Release the blog and activate the calendar

1. Verify the linked production hosting permits the site's freelance lead generation within the agreed budget. The existing Vercel `main` branch integration deploys automatically when pushed. The Vercel team was on Hobby when checked on 9 December 2026. [Vercel plan terms](https://vercel.com/legal/terms#4-hobby-plan)
2. Confirm migration `20261209000100` is recorded in the existing Supabase project's migration history. It has already been applied to Personal Portfolio. For a separate development environment, run the [blog migration](supabase/migrations/20261209000100_portfolio_blog.sql) after the enquiry migration.
3. Use `SITE_URL=https://sudhirkumar.me` in the existing production deployment. After the deployment is Ready, verify `/blog` is live, `/admin/blog` uses the existing sign-in, and `/sitemap.xml` includes `/blog`. Note the actual UTC time the deployment became production-ready.
4. Before the next 09:00 IST slot, run the production activation command below with that verified UTC timestamp. It uses the existing Supabase URL and server-only key from the environment or ignored `.env.local`. It checks the live blog canonical before writing. The transaction schedules all 30 posts or rolls back the entire seed. A retry returns the original schedule and preserves edits. A slug collision aborts the transaction without updating the existing article.

```powershell
node scripts/blog-calendar.mjs --activate-production 'YYYY-MM-DDTHH:mm:ssZ'
```

The command writes the actual launch-relative dates into `BLOG_CONTENT_CALENDAR.md`. Keep those dates in the release records. The dashboard shows the calendar and edits in IST. Scheduled records stay marked `scheduled` in storage, and the public view and dashboard treat them as published at the scheduled time. The database stores UTC instants. The list, article routes and sitemap read the current rule on every request. During rollout, the public sitemap should show the blog listing with no scheduled article URLs until the first slot. After it arrives, verify the first article's canonical and sitemap entry. Google discovers the published articles through the existing sitemap and internal links.

For review, run `node scripts/blog-calendar.mjs --check`, `npm run test:db`, and `node --test tests/blog-db.test.mjs`. Run `npm run build` before `npm run test:integration`. On Windows, `CIRCLE_NODE_TOTAL=2` reduces Next.js build workers if needed. The integration suite uses loopback provider fixtures and never sends real notification emails.

### Optional blog analytics

- **Vercel Web Analytics.** In the existing Vercel project's **Analytics** tab, enable Web Analytics if permitted by the project's plan and budget. Add `VERCEL_WEB_ANALYTICS_ENABLED=1` to Production environment variables before the next production deployment. The integration records page views with visitor approval. [Vercel setup](https://vercel.com/docs/analytics/quickstart)
- **GA4.** In Google Analytics open **Admin → Data collection and modification → Data streams → Web**, then select the stream for `https://sudhirkumar.me`. Copy its Measurement ID, starting with `G-`, into the Production environment variable `GA4_MEASUREMENT_ID`. Turn off Enhanced Measurement for that stream and remove any separate GA tag for this site before activation. The app emits its own page views and selected conversions with query strings excluded. [Enhanced Measurement settings](https://support.google.com/analytics/answer/9216061)
- **Verification.** Redeploy after adding the variables. Open the blog in a private window and select **Allow analytics** in the footer preferences. In GA4 Realtime, look for `page_view`, `article_engaged` after 30 seconds of visible reading and reaching the middle of the article, `contact_cta_click`, `whatsapp_cta_click` and `enquiry_submitted` after a successful form submission. Use controlled enquiries and remove test records after verification. Select **Decline analytics** to withdraw permission. Admin and demonstration routes are excluded from tracking.

Resend’s `onboarding@resend.dev` sender is for tests to the email address associated with the Resend account. Leave `CONTACT_FROM` unset on the public deployment until there is a verified sender. Gmail SMTP is a separate option that requires Gmail authentication and an SMTP integration. Google app passwords require a Google account with 2-Step Verification and app password availability. [Resend testing reference](https://resend.com/docs/dashboard/emails/send-test-emails) · [Google app passwords](https://support.google.com/accounts/answer/185833)


## Checks

```powershell
npm run lint
npm run typecheck
npm run build
npm run test:db
npm test
npm run test:integration
```

Playwright uses installed Google Chrome. By default it reuses an existing local server on port 3000 or starts one for the tests. Set `PLAYWRIGHT_BASE_URL` to test an already-running preview. The normal contact smoke test assumes unconfigured Supabase. The database suite applies the actual migration to embedded PostgreSQL. The separate integration suite uses the built app and isolated loopback substitutes for Supabase HTTP and Resend, with real SQL and RLS checks against embedded PostgreSQL. It needs no live credentials and sends no email. Production builds use webpack to avoid the Windows loopback worker issue observed with Turbopack. Development uses Turbopack.

## Visual references and assets

The redesign draws its motion and editorial pacing from [Playmaker Studio](https://www.playmaker.studio/) and its palette from the [Pinterest walkthrough](https://pin.it/1idV0JmdK). The gallery uses public captures of [Raaji Ladies Fashion](https://raajifashion.studio/) and the three local demo sites. Demo photographs are used under the [Unsplash license](https://unsplash.com/license). [Dental](https://images.unsplash.com/photo-1606811971618-4486d14f3f99) · [School](https://images.unsplash.com/photo-1509062522246-3755977927d7) · [House](https://images.unsplash.com/photo-1600596542815-ffad4c1539a9) · [Townhouse](https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde) · [Apartment](https://images.unsplash.com/photo-1600607687939-ce8a6c25118c).

Barlow Condensed, Manrope, IBM Plex Mono and Instrument Serif are self-hosted from Fontsource under their bundled licenses.

## Motion

GSAP and ScrollTrigger handle the portfolio animation. Lenis runs on desktop with a fine pointer when motion is allowed. Desktop featured work uses native sticky positioning and scroll-synchronized horizontal movement. Touch and reduced-motion layouts use ordinary document scrolling. The intro runs on the first direct Home visit in a browser session and tracks the home layout, font and optional portrait initialization.



### Sample imagery additions

All imagery represents fictional sample settings. Source photographs are used under the Unsplash license.

- Daylight Dental. [Treatment suite](https://images.unsplash.com/photo-1629909613654-28e377c37b09) · [Consultation](https://images.unsplash.com/photo-1606811841689-23dfddce3e95).
- Fieldnote Academy. [Campus](https://images.unsplash.com/photo-1562774053-701939374585) · [Classroom](https://images.unsplash.com/photo-1580582932707-520aed937b7b) · [Library](https://images.unsplash.com/photo-1507842217343-583bb7270b66) · [Science lab](https://images.unsplash.com/photo-1532094349884-543bc11b234d) · [Sport](https://images.unsplash.com/photo-1546519638-68e109498ffc).
- Stillwell Properties. [Dining room](https://images.unsplash.com/photo-1600607687920-4e2a09cf159d) · [Living space](https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea) · [Bedroom](https://images.unsplash.com/photo-1600607687644-c7171b42498f).

