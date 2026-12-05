# Changelog

## [0.5.13] - 2026-12-05 (Domain Migration to qura.thynxai.com & Technical SEO)
- Configured `https://qura.thynxai.com` as the canonical primary origin across `src/lib/seo.ts`, `content/site.json`, `.env.example`, `src/app/robots.ts` (`host` + `sitemap`), `src/app/sitemap.ts` (added `priority` and `changeFrequency`), and `public/llms.txt`.
- Added HTTP 308 permanent host redirect in `next.config.ts` from `www.qura.thynxai.com/*` -> `https://qura.thynxai.com/*`, normalized `www.qura.thynxai.com` in `getSiteBaseUrl()`, enabled rich-snippet `googleBot` meta directives (`max-image-preview: large`, `max-snippet: -1`, `max-video-preview: -1`) on indexable pages, and tightened `/concept` SEO title & description lengths (`48` & `154` chars).

## [0.5.12] - 2026-12-05 (/concept Interactive 3D Product Use-Case Showcase)
- Created `src/app/concept/page.tsx` (`/concept`) backed by typed schema data in `content/concept.json` and `src/lib/content.ts` (`ConceptPageSchema`, `getConceptContent()`), plus structured System-to-Field Topology matrix and consultation CTA.
- Built the 4-stage scroll-choreographed Three.js experience (`src/components/3d/ConceptUseCaseScene.tsx`, `src/components/3d/ConceptSequenceCanvas.tsx`, `src/components/3d/ConceptSequenceStage.tsx`) demonstrating Rural Sub-Centres, Campus Medical Stations, Hospital SaaS Interoperability (`QurA-Connect`), and District Hub-and-Spoke Command Fleets (`QurA-I + Thynx Labs`), complete with GSAP ScrollTrigger scrubbing, pointer parallax, clickable stage controls, resource disposal, and zero-WebGL static fallback.
- Wired `/concept` into header navigation (`content/site.json`, `src/components/ui/nav-icons.tsx`), `motion-footer.tsx`, `src/app/sitemap.ts`, `public/llms.txt`, and `scripts/check-content.ts`.

## [0.5.11] - 2026-12-05 (Direct 3D Hero Entry on /qura/pod)
- Removed the upper text hero banner from `src/app/qura/pod/page.tsx` so `/qura/pod` opens directly on the interactive 4-stage 3D `PodSequenceStage` (`Stage 01 / 04`), keeping an accessible `sr-only` `<h1>` landmark and clean header clearance (`pt-16` / `pt-24 sm:pt-28` static fallback) in `src/components/3d/PodSequenceStage.tsx`.

## [0.5.10] - 2026-12-05 (3D-Only /labs Hero Viewport)
- Removed the fallback poster `<Image>` (`labs-edge-pcb.jpg`) overlay from `src/components/3d/LabsPcbStage.tsx` and its unused `posterSrc`/`posterAlt` props from `src/app/labs/page.tsx` so the `/labs` hero viewport renders exclusively the live front-facing 3D PCB model.

## [0.5.9] - 2026-12-05 (Front-Facing 3D PCB Hero Orientation)
- Oriented the `/labs` 3D PCB & Edge Compute hardware assembly in `src/components/3d/LabsPcbCanvas.tsx` squarely front-facing (`0` yaw, symmetric camera alignment) and added front-face honeycomb exhaust vents on the anodized cyan collar.

## [0.5.8] - 2026-12-03 (/recognition Supported By Showcase)
- Added a "Supported by" architectural logo showcase on `/recognition` (`src/app/recognition/page.tsx`) featuring Startup India, Startup Odisha, and STPI from `public/supported by/`, backed by typed CMS data in `content/pages.json` and `src/lib/content.ts` (`PagesContentSchema.recognition.supportedBy`).
- Trimmed excess transparent padding losslessly across all three logo PNGs in `public/supported by/` for optical balance while preserving strict Spec M3 verification gating on certificate records.

## [0.5.7] - 2026-12-03 (Typography Refinement & Pill/Dot Removal)
- Replaced monospace (`font-mono`) English eyebrow labels and callouts with refined `Sora` geometric typography (`font-heading`) across `HeroSection.tsx`, `EditorialHero.tsx`, `team-section-1.tsx`, `LabsSection.tsx`, `ProductsSection.tsx`, `not-found.tsx`, `motion-footer.tsx`, `PodVisualShowcase.tsx`, `PodSequenceStage.tsx`, `PodOrbitViewer.tsx`, `ConnectArchitectureSvg.tsx`, and page headers (`/qura`, `/qura/pod`, `/qura/connect`, `/labs`), while keeping `font-mono tabular-nums` strictly for numeric indices and telemetry values.
- Removed the rounded pill container and indicator dot from hero and page-header eyebrows in `HeroSection.tsx` and `EditorialHero.tsx` so the uppercase tracked `Sora` eyebrow renders cleanly above the headline.

## [0.5.6] - 2026-12-03 (External S3 Hero Video Delivery)
- Removed local compressed hero video (`public/videos/hero-pod.mp4`) and configured `content/home.json` (`hero.videoSrc`) to stream directly from `https://x102zam.s3.ap-south-2.amazonaws.com/hero.mp4`.
- Allowed `https://x102zam.s3.ap-south-2.amazonaws.com` in `next.config.ts` `Content-Security-Policy` `media-src`, and scoped `'unsafe-eval'` / HMR WebSockets (`ws:`/`wss:`) strictly to non-production dev mode (`NODE_ENV !== 'production'`).

## [0.5.5] - 2026-12-03 (Technical, Schema, GEO & Media SEO Optimization)
- **Technical & Crawlability:** Added `src/app/favicon.ico`, `src/app/not-found.tsx`, explicit AI search/training bot policies in `src/app/robots.ts`, draft-excluding content-dated `src/app/sitemap.ts` (without deprecated `<priority>`/`<changefreq>`), and `robots: noindex` gating on draft/unverified pages (`/insights/[slug]` drafts, draft `/privacy` & `/terms`, empty `/recognition`). Hardened `next.config.ts` (`poweredByHeader: false`, `trailingSlash: false`, `AVIF/WebP` image formats, `CSP`, `HSTS`), `JsonLd.tsx`, and `GoogleAnalytics.tsx`.
- **SSR & Semantic Navigation:** Exposed full header route directory links (`sr-only` nav & icon labels) in `SiteHeader.tsx` and `DesktopDockNav.tsx`, converted footer `<h2>` / UI mockup `<h3>` headings to `<p>` with `<nav>` landmarks (`motion-footer.tsx`), suppressed misleading `/contact` links on unverified social labels, and added SSR-crawlable subsystem text across `LabsPcbStage.tsx`, `PodSequenceStage.tsx`, `PodOrbitViewer.tsx`, `PodVisualShowcase.tsx`, and `ConnectArchitectureSvg.tsx`.
- **Metadata, Schema.org v29.4, Internal Links & Content:** Normalized all 27 titles (`32–58` chars) and meta descriptions (`120–153` chars), enriched Schema.org `@graph` JSON-LD (`WebSite`, `Organization` + verified `founder`, `Product`, `WebApplication`, `CollectionPage`, `Service`, `AboutPage` + `Person`, `ContactPage`, `Blog`, draft-gated `BlogPosting`, and `BreadcrumbList`), fixed homepage `LabsSection` deep links to `/labs/[slug]`, expanded technical engineering scope & FAQs across all 12 services (`content/services.json`), added `public/llms.txt`, and stripped internal PRD/file-path leaks from `/recognition`.
- **Media & Core Web Vitals:** Compressed `public/videos/hero-pod.mp4` (`8.24 MB -> 1.69 MB`), resized `public/images/logos/thynxai-dark.png` (`7940x1643 -> 1200x248`), compressed generated studio JPEGs and active PNG posters, fixed `qura-kiosk-ui.png` extension/format mismatch, switched raw poster `<img>` tags to `next/image`, and removed offscreen `loading="eager"` flags with responsive `sizes`.

## [0.5.4] - 2026-12-03 (Thynx Labs 3D PCB Screen-Facing Framing & Cleanup)
- Tilted the Thynx Labs Edge Compute & PCB assembly (`src/components/3d/LabsPcbCanvas.tsx`) toward the viewer with cursor parallax and front key lighting.
- Removed the subsystem inspection prompt and 5-button selector bar beneath the `#labs-pcb-viewport` stage (`src/components/3d/LabsPcbStage.tsx`).

## [0.5.3] - 2026-12-03 (Thynx Labs 3D Edge Cube & Multilayer PCB Visual Overhaul)
- Added procedural PBR multilayer cobalt PCB textures (`src/components/3d/pcb-textures.ts`) with radial copper differential traces, gold vias, silkscreen fiducials, and metallic/roughness mapping derived strictly from `TOKENS.colors`.
- Replaced boxy low-detail placeholder meshes in `src/components/3d/LabsPcbCanvas.tsx` with a beveled white polycarbonate enclosure, diagonal structural ribs, geometric extruded hexagonal honeycomb top/side perforations, recessed 7-blade turbine impeller, instanced ferrite inductors, gold edge fingers, SMD passives, RF shield can, and matching deep-navy depth fog (`16,360` triangles, `33` draw calls).

## [0.5.2] - 2026-12-03 (Our Teams Page, Navigation & Title Update)
- Updated default/homepage `<title>` metadata (`src/app/layout.tsx`, `src/app/page.tsx`) to `QURA-I Engineering Intelligent Solutions`.
- Created `TeamSection` in `src/components/ui/team-section-1.tsx` adapted to ThynxAI/QurA-I design tokens, pure-CSS hover wave/portrait transitions, single/multi-member grid centering, and WCAG 2.2 AA heading hierarchy & social link accessibility.
- Added `/team` page (`src/app/team/page.tsx`) backed by typed schema (`content/pages.json`, `src/lib/content.ts`) with **Er. Subham Subhadarshi Panda** (`Founder & CEO`), portrait asset (`public/images/team/subham-subhadarshi-panda.jpg`), and LinkedIn link (`https://www.linkedin.com/in/subham-subhadarshi-panda-119965171/`).
- Registered `Our Teams` (`/team`) across header navigation (`content/site.json`, `nav-icons.tsx`, `SiteHeader.tsx` light-top detection), footer links, `sitemap.ts`, and `scripts/verify-m5.ts`.

## [0.5.1] - 2026-12-03 (UI Refinements: Brand Identity, Clear Header, Dock Sub-Menu, Full-Viewport Hero)
- Updated site `<title>` & Open Graph `siteName` to `QurA-I`, replaced `src/app/icon.svg` with cropped cyan circuit-pyramid `src/app/icon.png` derived from `qura-white.png`, and wired `qura-white.png` / `qura-blue.png` into `SiteHeader`.
- Made `SiteHeader` completely clear/transparent across top and scroll states (`pointer-events-none` bar shell with floating islands) using live luminance surface detection (`detectLightSurfaceUnderHeader`) for crisp ink adaptation on light/dark sections and added fixed-header top clearance on subpages.
- Replaced off-center vertical Products dropdown with a centered frosted 3-column sub-dock (`src/components/ui/ProductsSubDock.tsx`) matching `Dock` glass geometry, plus a hover-before-click guard so hovering then clicking keeps the sub-dock open.
- Removed the bottom metadata strip from `HeroSection` and sized the hero stage to `min-h-[100dvh]` for a true full-viewport entrance without white bottom edges peeking in.

## [0.5.0] - 2026-12-02 (Milestone 5, Hero Assembly Film & Unslop Polish)
- Replaced homepage 3D hero stage with silent, seamless looping modular pod assembly film (`public/videos/hero-pod.mp4` via `HeroVideoStage.tsx`) and fast-paint poster (`public/posters/home-hero.jpg`), using directional Deep Navy scrims and automatic static poster fallback for Static tier and `prefers-reduced-motion`.
- Upgraded `/qura/pod` equipment and digital consultation workflow media: replaced raw phone photos with studio renders (`connect-hero-studio.jpg`, `tech-edge-rack.jpg`) and replaced low-res UI dumps with razor-sharp component-rendered `PodWorkflowMockups` (`src/components/ui/PodWorkflowMockups.tsx`).
- Executed full-site `/unslop` overhaul across Header (`SiteHeader` opaque navy with zero-flicker async `DesktopDockNav` using `src/components/ui/dock.tsx`), Footer (GSAP ScrollTrigger parallax `CinematicFooter` in `src/components/ui/motion-footer.tsx` in normal document flow with deferred GSAP load, `THYNXAI` backdrop, marquee, and magnetic action pills), Recognition ledger (excluding test fixtures from homepage), and shared `<EditorialHero>` across `/qura`, `/qura/connect`, `/labs/[slug]`, `/technology`, `/about`, `/recognition`, `/insights`, and `/contact`.
- Generated 5 additional bespoke 16:9 studio visuals (`qura-platform-hero.jpg`, `connect-hero-studio.jpg`, `tech-edge-rack.jpg`, `about-engineering-lab.jpg`, `insights-hero-studio.jpg`) seamlessly blended edge-to-edge into dark `#0B1630` and light `#F6F7F9` hero backgrounds.
- Added GPU-composited CSS transitions (`MotionPrimitives.tsx`), offscreen `IntersectionObserver` pausing across 3D canvases (`PodSequenceCanvas`, `PodOrbitCanvas`), and isolated `src/components/3d/pcb-components.ts` to keep initial `/` pre-3D JS strictly under 200 KB gzipped.
- Added SEO & schema layer (`sitemap.ts`, `robots.ts`, `seo.ts`, `JsonLd`), consent-gated GA4 + `CookieConsentBanner`, security headers, `.env.example`, `README.md`, and `docs/deployment-aws.md`.

## [0.4.0] - 2026-12-02 (Milestone 4)
- Added structured lead-capture system (`POST /api/v1/enquiries/[track]`) with server-side Zod validation for all four tracks (`labs`, `qura`, `qura-pod`, `qura-connect`).
- Built the 7-step Thynx Labs Consultation Form (`LabsEnquiryForm`) with file upload controls (allowing PDF, JPG, PNG, DOC, DOCX up to 20 MB; rejecting ZIP until malware scanning is configured), plus focused enquiry forms (`ProductEnquiryForm`) embedded directly on `/qura`, `/qura/pod`, `/qura/connect`, and `/contact` (`ContactEnquiryHub` with `?product=` & `?service=` preselection).
- Added Prisma schema (`prisma/schema.prisma`, pinned Prisma `6.16.2`) for PostgreSQL lead & attachment persistence alongside local `storage/` fallback (`storage/leads.json`, private `storage/uploads/`, `storage/email-log.jsonl`) and CSV export CLI (`npm run export:leads`).
- Added sliding-window per-IP rate limiting, honeypot + minimum fill-time bot protection + optional Cloudflare Turnstile support, and semantic crimson `--color-danger` tokens in `src/styles/tokens.ts`.
- Verified E2E via Playwright (`scripts/verify-m4.ts`) covering all 4 tracks, validation gates, `.zip` rejection (client & server), honeypot 400, burst 429 rate limiting, private uploads, CSV export, and 0 desktop/mobile overflow.

## [0.3.0] - 2026-12-02 (Milestone 3)
- Built `/qura` (12 PRD §7.1 sections), `/qura/connect` (12 PRD §7.3 sections, light/indigo product-led layout, 2D SVG integration diagram, zero 3D, zero unverified compatibility claims), and `/labs` + 12 dedicated `/labs/[slug]` service pages with active promo slot (`content/promo.json`) and 3D PCB + Edge Compute Hero (`public/posters/labs-pcb.png`).
- Built `/technology`, `/about`, `/recognition` (strictly filtering `Verified && publicDisplay` against Pending/Expired/private fixture data), `/insights`, `/insights/[slug]`, `/contact`, `/privacy` (Draft), and `/terms` (Draft).
- Verified 0 `"SRI"` references, 0 `"HIPAA Certified"` claims, 0 desktop/mobile horizontal overflow, and 0 console/HTTP errors across all routes.

## [0.2.0] - 2026-12-02 (Milestone 2)
- Built the complete `/qura/pod` landing page with all 13 PRD §7.2 sections in order.
- Added pinned 4-stage 3D scroll sequence and separate interactive 3D orbit viewer with 5 keyboard-focusable hotspots and pre-rendered per-stage fallback posters.

## [0.1.0] - 2026-12-02 (Milestone 1)
- Initialized Next.js App Router, single-file design tokens (`src/styles/tokens.ts`), typed Zod content layer, homepage 9 sections, and procedural 3D QurA-Pod hero with High/Mid/Static tiers.
