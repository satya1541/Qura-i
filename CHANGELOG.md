# Changelog

## [0.2.0] - 2026-12-02 (Milestone 2)
- Built the complete `/qura/pod` landing page with all 13 PRD §7.2 sections in order.
- Added pinned 4-stage 3D scroll sequence (`Exterior` → `Exploded infrastructure` → `Interior consultation room` → `Deployment readiness`) scrubbing cleanly in both directions, plus pre-rendered per-stage fallback posters (`public/posters/pod-stage-1..4.png`, `pod-orbit.png`).
- Added separate interactive 3D orbit viewer (`OrbitControls enableZoom={false}`, `touch-action: pan-y`) with 5 keyboard-focusable subsystem hotspots and explode toggle.
- Added specifications table with `[OWNER TO SUPPLY]` entries and disabled technical brochure download slot.
- Overhauled Milestone 1 aesthetics using the `unslop` design methodology and added bespoke generated renders + anonymized UI/hardware photography.

## [0.1.0] - 2026-12-02 (Milestone 1)
- Archived PRD v1.0 summary (`docs/prd-v1.0.md`), decisions log (`docs/decisions.md`), and open items tracker (`docs/open-items.md`).
- Scaffolded Next.js App Router + TypeScript + Tailwind CSS + Three.js (`@react-three/fiber`, `@react-three/drei`) + GSAP ScrollTrigger + Lenis + Zod.
- Centralized all visual and motion tokens in `src/styles/tokens.ts`.
- Added typed content layer (`/content/*.json` + `/content/insights/*.mdx`) validated via Zod.
- Built corporate navigation (`PRD §6.1`), 9 homepage sections (`PRD §6.2`), and procedural 3D QurA-Pod assembly hero with `High` / `Mid` / `Static` capability tiers and `scripts/make-posters`.
