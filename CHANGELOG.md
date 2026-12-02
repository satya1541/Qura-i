# Changelog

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
