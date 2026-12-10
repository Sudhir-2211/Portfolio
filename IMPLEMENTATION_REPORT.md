# SK.dev portfolio refinement

## Delivered

- Updated the Raaji live link on the homepage, project library and case study to `https://raajifashion.studio/`. The configured URL redirects to `https://www.raajifashion.studio/`, which loaded the live tailoring site. The internal case study and desktop and mobile screenshots are available.
- Added the exact two-paragraph About introduction in first person. The existing skill list and service offerings are still present.
- Built 30 standalone sample pages. Each demo has its own visual identity, responsive internal navigation and unobtrusive return link. All sample routes use noindex metadata.
- Refreshed both preview sizes and each case study to represent the upgraded demos. The SK.dev layouts, navigation, gallery, loading experience, contact design and real enquiry integration were preserved.

| Sample | Scope |
| --- | --- |
| Daylight Dental, 13 pages | Treatment catalogue and four treatment details, fictional doctor profiles, patient journey, clinic gallery, interactive before/after illustrations, care journal, FAQs, contact and a local appointment preview |
| Fieldnote Academy, 10 pages | Vision, mission and principal’s message, faculty, three curriculum detail pages, admissions and contact forms, interactive campus guide and gallery, sports and enrichment, and a term calendar with filterable announcements |
| Stillwell Properties, 7 pages | Horizontal featured collection, keyword search and location/type/intent filters, three property details with galleries and interactive illustrative floor plans, amenities, neighbourhoods, company introduction, enquiry and local site-visit preview |

The form flows in all three demos run locally. They show preview results and do not submit an appointment, school application, enquiry or viewing. Names, properties and business details are fictional. The real portfolio enquiry still requires its existing delivery credentials.

## Competitor research

Reviewed navigation, first-view typography and photography, mobile layouts, service depth, calls to action and interactive patterns. The samples use original copy, layouts and diagrams. Photographs are illustrative and locally stored under the Unsplash license.

| Reference | Design and functionality observations |
| --- | --- |
| NUYU Dental & Aesthetics | Warm interior imagery and a calm serif hierarchy, with treatments, team and patient journey grouped around the booking path. [NUYU](https://www.nuyu-dental.co.uk/) |
| Aventura Dental Arts | Editorial treatment categories, a cinematic entrance, clinic information and consultation paths. [Aventura Dental Arts](https://aventuradentalarts.com/) |
| Nuvo Dental Arts | Direct access to general, cosmetic and specialty services, a prominent booking action, and material for patients preparing a visit. [Nuvo Dental Arts](https://www.nuvodentalarts.com/) |
| Supplied dental design studies | Scroll-led treatment storytelling, restrained masking and spa-inspired presentation informed Daylight’s arched imagery and care sequence. [Lumière Dental](https://www.themarketingdistrict.com/work/lumiere-dental) · [Dentopia NUYU study](https://www.dentopia.marketing/portfolio/nuyu-dental-aesthetics) · [Axtra Aventura study](https://axtrastudios.com/work/aventura-dental-arts) |
| American International School Chennai | Bold typography and imagery on mobile and a direct admissions enquiry route. [AISC](https://www.aischennai.org/) |
| Dhirubhai Ambani International School | Academics, admissions, events and campus information separated by visitor intent, with prominent institutional photography. [DAIS](https://www.dais.edu.in/) |
| Woodstock School | Campus-led imagery, accessible admissions routes, curriculum pathways and distinct student-life content. [Woodstock](https://www.woodstockschool.in/) |
| International School Bangkok | The published navigation offered another comparison for admissions, programme and student-life wayfinding. [ISB](https://www.isb.ac.th/) |
| Knight Frank | Search-oriented property discovery, editorial collections and a consultation action visible alongside the listing experience. [Knight Frank](https://www.knightfrank.com/) |
| Lodha | Large-format architectural photography, featured developments and residential project groupings. [Lodha](https://www.lodhagroup.com/) |
| DLF | Development imagery, property categories and a guided enquiry sequence. [DLF](https://www.dlf.in/) |
| Savills | Location-led discovery and direct access to property search from the home experience. [Savills](https://www.savills.com/) |

Sotheby’s presented a browser challenge, and the supplied Lodha domain refused the browser connection. The working Lodha Group site, Knight Frank, DLF and Savills provided the property comparison. ISB’s published content was available for review, while browser screenshots were blocked by its challenge.

## Verification and local review

- Visually reviewed all 30 sample routes in Chrome at desktop, tablet and mobile widths. The link crawl found no broken internal routes or anchors. Screenshots and diagnostics are in `artifacts/`.
- ESLint, TypeScript, the production build and all 23 Playwright tests passed. Browser coverage includes the sample routes and indexing directives, internal navigation, gallery controls, comparison slider, property rail and filters, local forms, and the Raaji new-tab actions.
- Opened all three Raaji live buttons in Chrome against the real destination. Verified the in-browser hero mask sequences and navigation on each sample.
- [Home](http://localhost:3000/) · [Projects](http://localhost:3000/projects) · [Contact](http://localhost:3000/contact)
- [Daylight Dental](http://localhost:3000/samples/daylight-dental) · [Fieldnote Academy](http://localhost:3000/samples/fieldnote-academy) · [Stillwell Properties](http://localhost:3000/samples/stillwell-properties)

The review server uses `127.0.0.1:3000`. To stop the background server from the project folder while it is running, use the first command. Use the second to restart in your terminal.

```powershell
taskkill.exe /PID (Get-Content artifacts/dev.pid) /T
npm run dev -- --hostname 127.0.0.1 --port 3000
```


## Contact system, admin dashboard and client offer

- Published `sudhirkumarjpml@gmail.com` and the supplied WhatsApp number in the contact page, navigation and shared portfolio contact links. Verified that WhatsApp redirects to its conversation endpoint with the exact phone and prefilled message. The floating button is scoped to the main portfolio.
- Added the first-year domain and hosting offer to Home, Services and Contact with eligibility, standard-plan and renewal terms. Existing SK.dev layouts, motion and sample sites were preserved.
- Added international phone and privacy consent validation, a same-origin submission endpoint, honeypot, SQL rate limit and safe retries. The form shows success only after Supabase confirms storage. Resend notifications use the client’s email as Reply-To and do not affect saved enquiries.
- Created the Supabase migration with restricted grants and Row Level Security. The private dashboard uses Supabase Auth, server-managed HttpOnly cookies and a confirmed account plus an administrator membership row. It supports counts, search, filters, details, statuses, private notes, confirmed deletion, guarded CSV export, direct replies and logout.
- Passed ESLint, TypeScript and the production build. All 24 public Playwright tests, 5 migration tests and 3 configured integration tests passed. The configured runs used embedded PostgreSQL for the real migration and RLS rules, with loopback substitutes for Supabase Auth/HTTP and Resend. Failure of the notification provider was simulated and storage was confirmed. The test-only service key was absent from browser bundles.
- Reviewed the offer, contact form, admin sign-in and configured inbox at 390, 820 and 1440 px. The screenshots in `artifacts/` use fictional test enquiries.

## Live Supabase and GitHub handover

- The project is connected to the live Personal Portfolio Supabase database. Migration `20261208000100` is recorded, row-level security is active, and public and anonymous signups are disabled. Local credentials are stored in the ignored `.env.local`.
- The confirmed owner account is on the enquiry allowlist. A single-use Supabase session authenticated the live check. The email and password flow passed the automated integration test. Initial password selection remains with the owner. Run the masked terminal command documented in [private admin setup](README.md#enquiries-and-private-admin-setup).
- Submitted and removed a clearly labelled test enquiry using the actual Contact and Admin pages. Verified storage directly through Supabase, the new-enquiry indicator, search, filters, contact details, reply destinations, persisted status and notes after reload, CSV export, guest access rejection and logout. The reply destinations used synthetic contact details. Reviewed the live inbox on desktop and mobile.
- The source is tracked on GitHub `main` and the website is running locally. Supabase has access to the repository at the GitHub organization level. The project's automated integration has no repository selected. Resend remains optional. [GitHub repository](https://github.com/Sudhir-2211/Portfolio)

## Vercel Hobby eligibility

Vercel's Hobby plan is limited to personal or noncommercial use. Vercel staff also identified a self-employed services showcase as commercial when it promotes paid work. The current portfolio solicits projects through its services and quote copy, first-year domain and hosting offer, project enquiry form and project-prefilled WhatsApp link. [Vercel Hobby terms](https://vercel.com/legal/terms#4-hobby-plan) · [Vercel staff clarification](https://community.vercel.com/t/fair-use-of-the-hobby-plan/2725)

## Existing Vercel deployment

- The owner deployed the existing portfolio. The linked project uses Next.js at the repository root and deploys the GitHub `main` branch. [Vercel project](https://vercel.com/sudhir-kumar1/portfolio) · [Live portfolio](https://portfolio-gray-seven-21.vercel.app/) · [Live admin](https://portfolio-gray-seven-21.vercel.app/admin)
- Production uses the existing Supabase URL, publishable key, and server secret. Added `SITE_URL` for the production alias. Administrator access is enforced by Supabase Auth and the existing membership policy. Email notifications remain optional without a configured sender.
- All 24 public browser checks passed on Vercel, including the case studies, 30 sample routes, responsive layouts, menu and scroll interactions, contact links and offer. Lint, TypeScript, the optimized build, five database tests and three isolated integration tests passed.
- Verified password login and Secure, HttpOnly, SameSite=Lax cookies on HTTPS. Submitted a labelled enquiry through production Contact, confirmed it in Supabase, and checked the new indicator, search, status filter, client details, reply destinations, persistent status and notes, and CSV. Deleted only the test enquiry and confirmed its removal. Guest access was denied and logout removed access.
- The SEO update configures canonical links, social cards, personal and professional structured data, robots directives, and the public-page sitemap. Admin and demo routes keep `noindex` and stay out of the sitemap.

## Enquiry email notifications

- The Resend email contains the submission reference and UTC time, client details, project requirements, budget, consent and the live admin link. It uses the submitted client email as Reply-To. A successful database write remains valid if Resend returns an error or times out.
- Vercel already has a secret `RESEND_API_KEY` and the production `SITE_URL`. The Resend account has no verified sending domain. Production notifications require a verified sender in `CONTACT_FROM`. [Notification setup](README.md#optional-email-notifications)

## Custom domain and search setup

| Purpose | Record | Host | Value | TTL |
| --- | --- | --- | --- | --- |
| Apex | A | @ | `216.198.79.1` | 30 minutes |
| Apex | A | @ | `64.29.17.1` | 30 minutes |
| WWW | CNAME | www | `ac78b2b7b23b23dc.vercel-dns-017.com.` | 30 minutes |
| Resend DKIM | TXT | resend._domainkey.notify | Resend-provided public key | Automatic |
| Resend SPF | CNAME | rsend.notify | `rsend-apne1.forge.rmta.net.` | Automatic |
| Resend SPF | CNAME | send.notify | `send.forge.rmta.net.` | Automatic |
| DMARC | TXT | _dmarc.notify | `v=DMARC1; p=none;` | Automatic |
| Search Console | TXT | @ | Google-provided verification value | Automatic |

- Namecheap BasicDNS serves the website, Resend and Search Console records. The original Namecheap email forwarding settings were preserved.
- Vercel is configured for the apex and a permanent www redirect. Search Console confirmed Domain property ownership. [Vercel project](https://vercel.com/sudhir-kumar1/portfolio) · [Search Console property](https://search.google.com/search-console?resource_id=sc-domain%3Asudhirkumar.me)
- Notifications now render the submission date and time in IST. Professional metadata identifies Chennai, Korattur and Ambattur as service areas. Admin and demo pages retain indexing exclusions.

The development server is available at [Home](http://localhost:3000/), [Contact](http://localhost:3000/contact) and [Admin](http://localhost:3000/admin), bound to `127.0.0.1:3000`.

## Local SEO and 30-day blog

### Implementation

- The intended public URL is [Blog](https://sudhirkumar.me/blog) and the private workspace is [Blog management](https://sudhirkumar.me/admin/blog). The fullscreen menu links to the blog. The homepage keeps the approved layout and does not contain an article section.
- The editorial listing includes a featured guide, search, category filters, images, reading times and pagination. Articles include article and breadcrumb structured data, canonical and social metadata, author and publication details, a table of contents when useful, editorial links, portfolio references, contact and sharing.
- The workspace shares the existing Supabase administrator membership and session. It includes a content editor with SEO fields, category and tag controls, publication workflow, private previews, state counts, filters and the editorial calendar. Archive, unpublish and delete operations prompt for confirmation. Published slug changes prompt for confirmation because old article URLs will stop working.
- Homepage, projects and contact metadata identify the developer and relevant services. The existing service schema and contact page describe the Chennai service area, including Anna Nagar, Korattur, Ambattur, Mogappair, Padi and Villivakkam. Articles provide distinct locality detail drawn from practical examples. Case study links identify completed work and demonstration sites.

### Search intent and editorial research

- Chennai results included independent service portfolios, agency portfolios, directories, locality service pages and cost guides. Hiring articles therefore include questions for shortlisting providers, acceptance examples and scope comparisons. Cost guides use labelled hypothetical budgets. No market volume or position estimates were inferred. [Independent provider example](https://webvaasal.in/about) · [Agency project portfolio](https://portfolio.ragadesigners.com/) · [Anna Nagar service result](https://freelancerx.in/services/website-development-in-anna-nagar-chennai/) · [Local provider directory](https://www.localsaathi.in/chennai/website-designers) · [Cost guide result](https://zerotoonedigital.com/website-cost-chennai-small-business-2026/)
- The six locality guides cover different visitor and business needs. Anna Nagar covers hiring for appointment services. Korattur covers branch choice using completed client work. Ambattur covers specification-led B2B enquiries. Mogappair covers appointment confirmation. Padi covers trade quotes and service coverage. Villivakkam covers catalogues and pickup. Guide dates and links are in the [editorial calendar](BLOG_CONTENT_CALENDAR.md).
- Technical SEO references include Google Search Central's starter, article markup and sitemap documentation. Performance and local-profile guides use the official platform resources. [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) · [Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article) · [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Google Business Profile guidelines](https://support.google.com/business/answer/3038177) · [Web Vitals](https://web.dev/articles/vitals)

### Deployment and publication

| Check | Status |
| --- | --- |
| Editorial content | 30 original articles, 23,634 words across the campaign |
| Supabase | Migration `20261209000100` applied and recorded in Personal Portfolio. Verified RLS, both blog policies and no anonymous insert or calendar activation permissions. |
| Campaign | Ready to seed after the production app release. No campaign or public article rows in production. |
| First publication | Next Chennai calendar day after the verified production app release at 09:00 IST. Actual date pending. |
| Last publication | The 30th consecutive daily slot at 09:00 IST. Actual date pending. |
| Publication mechanism | Supabase compares the scheduled UTC timestamp with its database clock. Uncached Next.js list, article and sitemap requests use the same eligibility filter. No daily job or deploy is required. |
| GitHub and Vercel | The existing production branch and deployment were verified at `c967faa`. A push to `main` automatically deploys to the Hobby team. The blog release is pending a permitted production path within the ₹0 budget. |
| Additional expenditure | ₹0 |

Hobby is restricted to personal or noncommercial use. The confirmed linked project is on Hobby, and this release is designed to generate paid freelance enquiries. No plan change was purchased. [Vercel project](https://vercel.com/sudhir-kumar1/portfolio) · [Vercel Hobby terms](https://vercel.com/legal/terms#4-hobby-plan)

### Verification

- ESLint, TypeScript, and the optimized production build passed. All 24 public browser tests passed, including the homepage, menu, responsive layouts, case studies, demonstration pages and the contact form. The existing desktop project gallery emitted an image loading performance advisory during its passing test.
- All nine database tests passed. They ran both migrations in embedded PostgreSQL, confirmed authorisation and future visibility boundaries, installed the actual 30-article corpus against a controlled deployment clock and verified atomic failure on a slug collision. Retrying the seed preserved owner edits.
- All six integration tests passed. They covered private preview access, the article and sitemap transition at a controlled timestamp, metadata and structured data, category filtering, responsive layout, pagination, GA4 consent, existing Supabase enquiry storage and Resend notification handling. Resend used a local substitute, including a simulated failure. The notifications used the configured canonical-domain admin link. Fixture databases were ephemeral and browser assets were checked for server-only keys.
- Live read-only checks verified the production migration record, RLS, no public insert or calendar activation grant, and successful anonymous calls to the public blog view and categories RPC. The production campaign contains zero active rows pending the web release.

### Search Console and analytics

- Search Console showed verified ownership of the Domain property, `sitemap.xml` submitted with `Success`, and the homepage indexed. The homepage was crawlable with indexing allowed. Its declared canonical was `https://sudhirkumar.me/` and Google selected the inspected URL. The live robots file references the custom-domain sitemap. The current production `/blog` returns 404 until the app is released. [Search Console property](https://search.google.com/search-console?resource_id=sc-domain%3Asudhirkumar.me) · [Live sitemap](https://sudhirkumar.me/sitemap.xml)
- Vercel's existing dashboard offered to enable Web Analytics. The package integration is ready and requires dashboard enablement plus `VERCEL_WEB_ANALYTICS_ENABLED=1`. The integration uses visit consent and sends public page paths without search parameters. [Vercel setup](https://vercel.com/docs/analytics/quickstart) · [Vercel Analytics pricing](https://vercel.com/docs/analytics/limits-and-pricing)
- No GA4 Measurement ID was available in the existing app or Vercel configuration. Optional GA4 support includes consent-gated public page views, engaged article visits, contact and WhatsApp clicks and successful enquiry events. The app sends no enquiry field values and strips search and query data from analytics page URLs. Follow the [analytics setup in the README](README.md#optional-blog-analytics) to configure GA4 on an eligible deployment.

## 10 December production blog recovery

- The production schema, RLS, and blog deployment were live with an empty `blog_posts` table. The separate data activation had been missed, and its launch-relative installer requires execution before the first slot.
- Loaded the 30 validated articles atomically using the existing authenticated admin role. Published the first article at 09:23:31 IST on 10 December 2026. The remaining 29 rows are scheduled daily at 09:00 IST (03:30 UTC) from 11 December 2026 through 8 January 2027. The slug and campaign-day constraints protect the calendar against duplicates. [First article](https://sudhirkumar.me/blog/choose-web-developer-chennai) · [Editorial calendar](BLOG_CONTENT_CALENDAR.md)
- Confirmed the live listing, article and sitemap after seeding. The next article stayed private. The uncached routes read the database’s timestamp-based view. The dashboard calculates effective publication status. The local calendar command now only validates and writes documentation.
- Search Console lists `http://sudhirkumar.me/` and `https://www.sudhirkumar.me/` as redirects. Both intentionally return 308 to the HTTPS apex. Its crawled-but-not-indexed examples are the homepage, contact page, projects page and the Raaji, Daylight, Fieldnote and Stillwell case studies. They serve HTTP 200 with distinct metadata, self-canonicals, server-rendered content and sitemap entries. Expanded project-specific case-study details and added a contextual link to the hiring guide.
- The site and database withhold scheduled articles. The Markdown sources remain readable in the public GitHub repository at the owner's direction.
- Verified the live admin count and next publication time. Confirmed that a labelled production enquiry reached Gmail from the verified sender with the expected Reply-To and the custom-domain admin link. Deleted the test enquiry.
- Google accepted the indexing request for the first guide. This is a request to crawl, and the guide's indexing status remains pending.

