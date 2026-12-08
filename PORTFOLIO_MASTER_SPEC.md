# Freelance Web Development Portfolio — Master Build Specification

## 1. Execution mandate
Act as a senior creative developer, UI/UX designer, full-stack engineer and QA engineer. Build the complete working website in this workspace in one continuous implementation session. Inspect existing files first; preserve unrelated work. If empty, scaffold the application. Make reasonable reversible decisions without stopping for phase approvals. Do not merely output a plan or code snippets. Implement, run, inspect, test, fix and document. Never publish or purchase services without authorization.

### Usage-efficient execution and recovery
Target GPT-6.2 Sol with Medium reasoning at Standard speed, suitable for a Plus allowance. Aim for one autonomous session but do not assume unlimited usage. Implement the core portfolio first, then samples, then integrations and final QA. Reuse components and avoid unnecessary dependencies, repeated full-repository scans, redundant screenshots and repeated full builds. Keep visual quality and accessibility requirements intact. Maintain a concise `BUILD_PROGRESS.md` after each milestone with completed work, remaining tasks, files changed, test status and exact next steps. If interrupted, resume from that file and existing code without rebuilding completed work. Do not buy credits or enable paid services. Prefer a working core website over unfinished optional enhancements.

## 2. Primary visual reference (highest priority)
https://pin.it/1idV0JmdK

Open the reference using available browser tools and inspect any supplied screenshots or recording. Analyze layout, typography, spacing, colors, portrait treatment, navigation, transitions, scroll choreography, timing and responsive adaptation. Create an original implementation closely inspired by those characteristics, not a copy of another person's identity, assets or text. The reference overrides the fallback visual direction below. If inaccessible, inspect local reference assets; otherwise proceed with the fallback and explicitly report that fidelity could not be verified. Do not claim to have seen inaccessible material.

Fallback: premium editorial creative-developer aesthetic, charcoal/near-black background, warm off-white text, one restrained accent, oversized expressive headings, generous whitespace, subtle texture, asymmetric compositions, polished device mockups and purposeful motion. Avoid generic SaaS templates, excessive glassmorphism, repetitive cards, neon gradients and decorative clutter. Define reusable design tokens. Use licensed fonts and assets only.

## 3. Identity and positioning
- Name: Sudhir Kumar J
- Role: Freelance Full-Stack Web Developer
- Location: Chennai, India; available for remote projects internationally.
- Background: Engineering student at SRM University; mention naturally in About, not as the main selling point.
- Suggested headline: “I build websites that make businesses stand out.”
- Supporting copy: “I design and develop modern, responsive websites and full-stack applications that help businesses establish a professional online presence.”
- Primary CTA: View Projects. Secondary CTA: Let's Work Together.
- Do not invent client counts, revenue, years of experience, testimonials, certifications, ratings or business outcomes. Do not mention AI in public-facing copy. Do not invent personal contact details or social links.
- Keep availability, profile copy, links, contact information and services in a typed central configuration. Hide missing links; use clearly documented development placeholders only where necessary. Never display a fake email or phone number.

## 4. Architecture and navigation
Use Next.js App Router, TypeScript strict mode, Tailwind CSS, Motion (Framer Motion) and CSS. Use GSAP only if required for the reference's advanced scroll choreography; avoid competing animation systems. Use stable compatible packages, npm lockfile, ESLint and optimized local images. Prefer static generation and server components; isolate client-side animation and filtering. Target local development and review only for this session. Keep future deployment possible, but do not deploy or configure public hosting.

Routes:
- `/` — Home: personal profile, selected work teaser, services, skills, process, about and contact CTA.
- `/projects` — dedicated project library containing previous work and every available website sample; View Projects must navigate here, not scroll to a home section.
- `/projects/[slug]` — individual case studies for completed work and samples.
- `/samples/[slug]` — working demonstration sites, when local demos are implemented; independent visual identities.
- `/contact` — enquiry page.
- Custom 404 and error handling.

Header: personal wordmark, Home, Projects, Services (home anchor), About (home anchor), Contact; active route indicators, mobile menu, keyboard access, no overlay glitches. Footer: navigation, verified social links, copyright with current year, contact CTA. All navigation must work on direct visits and refresh.

## 5. Home page — mandatory profile-first experience
Hero should dominate the first viewport without hiding essential content. Create an appealing responsive profile using a real portrait if supplied in `public/images/profile/`. Preserve face and aspect ratio, use editorial crop and framing. Never fabricate a portrait of the owner; if absent use a designed initials monogram (SK) and make replacing it trivial. Desktop: reference-led composition, profile image and typography in a balanced asymmetric layout. Mobile: reflow naturally, no horizontal scrolling or clipped face; keep name, role and primary CTA immediately discoverable. Add a restrained availability indicator only if configured. Provide optional verified GitHub, LinkedIn, Upwork and Fiverr links. Use the name and role prominently.

Below hero: selected work (Raaji Ladies Fashion and up to two clearly labelled website samples, linking to case studies), service offerings, about, tech stack, work process, concise FAQ and contact CTA. Do not duplicate the full project library on home. Use compelling actual project screenshots rather than generic stock imagery. No empty decorative sections.

Services: business websites, responsive redesigns, full-stack web apps, admin dashboards, basic technical SEO, deployment and maintenance. E-commerce or booking integrations can be listed as available services only if genuinely offered; avoid unsupported claims. Domain/hosting terms are agreed per project, not a universal free promise. FAQ: project scope, timeline, pricing by requirements, domain/hosting ownership, revisions, maintenance. Work process: discovery → design → development → testing → launch and handover.

## 6. Projects page — complete project library
Use editorial project tiles with large screenshots, project name, category, short description, verified tech stack, status and relevant actions. Provide accessible filters: All, Completed Work, Website Samples; optionally search if enough items exist. Show meaningful empty states. All samples discovered in the workspace or supplied assets must appear, not just a handpicked subset. Do not search private folders outside authorized workspace. Keep one typed project registry as source of truth. Each entry supports slug, title, kind (client/personal/demo), category, description, role, features, stack, images, live URL, source URL, demo route, featured flag and publication status. Only expose public links and verified claims. Make adding a new sample possible by adding data and assets, without editing page components.

Known work to include (web development only; exclude all analytics and unrelated academic projects from every public page, registry, filter and metadata):
1. Raaji Ladies Fashion — completed business website for a tailoring shop in Korattur. Live: https://raaji-ladies-fashion-aotl.vercel.app/ . Stack reported: Next.js, TypeScript, Supabase. Features reported: responsive service catalogue, gallery, pricing guide, branch-specific enquiries and private admin dashboard. Verify against available code/live site; qualify or omit anything not verified. Customers bring their own fabric; it is a tailoring shop, not a boutique. Never use the word “alteration” or invented testimonials/prices/guarantees. Do not expose private admin routes, credentials, customer records or proprietary backend screenshots.

Inventory existing samples first, including screenshots, repositories and exported assets. If only screenshots exist, present a screenshot gallery, not a fake live link. If no additional sample sites are supplied, build three polished, functional local demonstration sites: dental clinic (services, doctor section, appointment enquiry demo), school (admissions, facilities, announcements), real estate (property cards, working filters and enquiry demo). These are new fictional concepts, not past client work. Clearly label them “Concept / Demo”; use fictional brands and illustrative content, no fabricated endorsements, real patient data or misleading business addresses. Demo forms must not transmit data or pretend to make bookings; show a clearly labelled local demonstration result. Each demo should have a distinct industry-appropriate responsive design, usable navigation and working interactions. Provide a return-to-portfolio link. Keep them lean; do not build unrelated production backends for demo sites.

## 7. Case study pages
Each project gets a real route with hero, screenshot gallery, overview, objective, scope, features, implementation/stack, and relevant live/demo/source links. Include desktop and mobile previews when available. Show actual results only when evidenced; otherwise describe delivered functionality. Add next/previous project navigation and contact CTA. Use accessible image lightbox only if useful; support Escape, focus return and keyboard navigation. Capture screenshots from accessible real websites or locally running demos with browser tools if available. Store optimized images locally, not fragile hotlinks. If screenshots cannot be captured, use honest branded project title artwork, never fake screenshots of completed work.

## 8. Motion and interaction specification
Match the Pinterest reference's actual motion when inspectable. Fallback: hero portrait reveal and staggered text entrance (roughly 500–900 ms), scroll-triggered section reveals (400–650 ms, once), subtle project image scale on hover, animated navigation underline, brief route transitions (200–350 ms) that never delay navigation excessively. Use transform/opacity and avoid layout thrashing. Optional subtle parallax on desktop only. No scroll hijacking, forced splash screen, custom cursor on touch, or persistent animations that distract from reading. Respect prefers-reduced-motion; content must remain visible without JavaScript animation. Mobile interactions must not depend on hover. Clean up observers, timers and animation contexts.

## 9. Contact and backend
Contact page: name, email, optional company, project type, optional budget range, message and consent notice. Accessible labels, inline validation, server-side validation, submission loading/success/error states. Use a server-side endpoint with an optional configured email provider (e.g. Resend) and/or Supabase enquiry storage; never expose secrets in browser code. Add `.env.example`, document configuration, validate length and email, rate-limit with a deployment-compatible mechanism and include a honeypot. If provider credentials are missing, show an honest unavailable state and verified direct contact options if configured; never report a successful submission without delivery/storage. If Supabase used, enable RLS and deny anonymous reads; keep service role server-only. No admin portal needed for this portfolio unless existing scope requires one. Do not require paid services to run local previews.

## 10. Accessibility, SEO, performance and security
Semantic headings, landmarks, skip link, visible focus, keyboard navigation, accessible menu and forms, descriptive alt text, adequate contrast (WCAG AA), touch targets around 44px. Test 320, 375, 390, 768, 1024, 1440 and 1920px widths; no horizontal overflow. Responsive typography with clamp, stable image dimensions, optimized images, lazy-load below fold, avoid excessive client bundles. Use meaningful metadata per route, Open Graph, sitemap, robots, canonical URLs once real domain configured, Person and appropriate service structured data without fabricated details. Do not index demo sites if they could confuse search users. Aim for Lighthouse 90+ performance and 95+ accessibility/SEO on representative pages, but report actual measurements only. Validate external URLs, use safe external link attributes, avoid unsafe HTML, keep secrets out of git, and do not collect unnecessary personal data.

## 11. Suggested repository organization
- `src/app/` routes and metadata
- `src/components/` layout, profile, motion, project and form components
- `src/data/projects.ts` typed project registry
- `src/config/site.ts` identity, contact and social settings
- `src/lib/` validation, server-only integrations and utilities
- `public/images/profile/`, `public/images/projects/`, `public/images/samples/`
- `tests/` browser smoke tests
- `.env.example`, `README.md`, `IMPLEMENTATION_REPORT.md`

Adapt to existing conventions rather than restructuring unnecessarily.

## 12. Execution and acceptance checklist
1. Inspect repository and visual reference, inventory real assets, select design tokens and routes.
2. Implement all pages, components, project registry, demos and responsive motion; do not stop after scaffolding.
3. Install dependencies, run development server, inspect pages in a browser if available. Capture desktop/mobile screenshots and refine typography, spacing, image cropping and motion. Use browser screenshots to compare with reference when available.
4. Run lint, TypeScript check, production build and automated smoke tests (Playwright or equivalent). Verify home View Projects opens `/projects`; filters, each case study, demos, mobile menu, keyboard navigation, reduced motion, direct URLs, 404, contact validation and honest submission states. Fix failures and rerun. If browser tooling is unavailable, report untested visual checks explicitly.
5. Provide README with local startup, environment variables, how to add projects, replace portrait, configure social/contact links, run and review locally; leave domain and hosting setup for a later authorized phase. Include any migration needed and deployment-specific limitations.
6. Final report: implemented routes/features, files changed, tests actually run and results, reference accessibility/fidelity, assumptions, missing assets/credentials, remaining local review steps. No false claim of production readiness if integrations or tests remain unverified.

Definition of done: complete runnable portfolio, responsive profile-first homepage, dedicated full project/sample library, working case study routes and demo interactions, coherent reference-led design, accessible motion, no broken internal links, successful production build where environment permits, and clear handover. Do not ask for routine phase approval; only stop for genuinely blocking permissions or destructive decisions.

## 13. Mandatory final localhost handover
After implementation, linting, tests and production build, start the Next.js development server using `npm run dev -- --hostname 127.0.0.1 --port 3000`. Keep it running for the user to review if the environment supports persistent processes. Verify that http://localhost:3000 and http://localhost:3000/projects respond successfully. If port 3000 is occupied, use another available port and report the actual URL. If the agent runs remotely, explain that its localhost is not the user’s computer and provide the exact local startup commands. If persistent processes are unavailable, report this honestly and provide `npm install` followed by `npm run dev` from the project directory. Do not deploy to Netlify, Vercel or any public host, purchase a domain, or expose a public tunnel. End the implementation report with the actual verified localhost URL, server status and how to stop/restart the server.
