# Changelog

## [0.3.0] - 2026-12-02 (Milestone 3)
- Built `/qura` (12 PRD §7.1 sections), `/qura/connect` (12 PRD §7.3 sections, light/indigo product-led layout, 2D SVG integration diagram, zero 3D, zero unverified compatibility claims), and `/labs` + 12 dedicated `/labs/[slug]` service pages with active promo slot (`content/promo.json`) and 3D PCB + Edge Compute Hero (`public/posters/labs-pcb.png`).
- Built `/technology`, `/about`, `/recognition` (strictly filtering `Verified && publicDisplay` against Pending/Expired/private fixture data), `/insights`, `/insights/[slug]`, `/contact`, `/privacy` (Draft), and `/terms` (Draft).
- Verified 0 `"SRI"` references, 0 `"HIPAA Certified"` claims, 0 desktop/mobile horizontal overflow, and 0 console/HTTP errors across all routes.

## [0.2.0] - 2026-12-02 (Milestone 2)
- Built the complete `/qura/pod` landing page with all 13 PRD §7.2 sections in order.
- Added pinned 4-stage 3D scroll sequence and separate interactive 3D orbit viewer with 5 keyboard-focusable hotspots and pre-rendered per-stage fallback posters.

## [0.1.0] - 2026-12-02 (Milestone 1)
- Initialized Next.js App Router, single-file design tokens (`src/styles/tokens.ts`), typed Zod content layer, homepage 9 sections, and procedural 3D QurA-Pod hero with High/Mid/Static tiers.
