# ThynxAI Ecosystem Website

Official corporate & product web platform for **Thynx AI Private Limited** (*"Building Intelligence. Engineering the Future."*), featuring the **QurA-I** healthcare product line (**QurA-Pod** and **QurA-Connect**) alongside the **Thynx Labs** custom hardware, PCB, embedded, edge AI, and IoT engineering division.

## Stack Overview
- **Framework:** Next.js 16 App Router (`TypeScript`, React 19) + Tailwind CSS v4
- **3D & Motion:** Three.js / `@react-three/fiber` / `@react-three/drei`, GSAP ScrollTrigger + Lenis smooth scroll
- **Forms & Validation:** React Hook Form + Zod (`POST /api/v1/enquiries/[track]`)
- **Database:** Prisma `6.16.2` (`prisma/schema.prisma`) targeting PostgreSQL when `DATABASE_URL` is configured, with automatic local JSON/JSONL fallback under `storage/` during development
- **Design System:** Single-file token registry in [`src/styles/tokens.ts`](src/styles/tokens.ts) mapped to Tailwind v4 CSS variables in [`src/app/globals.css`](src/app/globals.css)

## Quick Start
```bash
npm install
npx prisma generate
npm run check:content
npm run typecheck
npm run lint
npm run build
npm run start
```

## Available Scripts
| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production static, SSG, and dynamic server routes |
| `npm run start` | Serve production build |
| `npm run check:content` | Validate all `content/` JSON & MDX schemas + enforce zero `SRI` / `HIPAA Certified` & zero hard-coded hex colors |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run make-posters` | Re-render deterministic static WebGL posters under `public/posters/` |
| `npm run export:leads` | Export captured enquiries from PostgreSQL (`DATABASE_URL`) or `storage/leads.json` to CSV |

## Updating Copy, Promo Banner & `[OWNER TO SUPPLY]` Fields
Every public text string, image path, service listing, promo banner, and recognition record lives inside typed JSON/MDX files under `content/`:
- `content/site.json` — header nav, footer columns, legal/social placeholders
- `content/home.json` — homepage hero, product showcase cards, Labs, Technology, Impact, Insights, CTA
- `content/qura-parent.json`, `content/qura-pod.json`, `content/qura-connect.json` — product landing pages
- `content/promo.json` — Thynx Labs featured programme slot (`active`, `startDate`, `endDate`, copy, CTA)
- `content/services.json` — all 12 Thynx Labs engineering service categories
- `content/recognitions.json` — recognition entries (only items with `verificationStatus: "Verified"` and `publicDisplay: true` render publicly)
- `content/forms.json` — dropdown options, upload constraints, and privacy notices
- `content/insights/*.mdx` — Insights articles (rendered on `/insights` and `/insights/[slug]`)

Run `npm run check:content` after any content edit to validate schemas before deploying. Track all pending owner inputs in [`docs/open-items.md`](docs/open-items.md).

## Replacing the Procedural 3D Pod with a Custom CAD / Blender `.glb`
The homepage hero, `/qura/pod` 4-stage scroll sequence, and `/qura/pod` orbit viewer automatically load a real CAD asset when placed at:
```text
public/models/pod.glb
```
Keep exported models `<= 3 MB` with Draco or Meshopt geometry compression and WebP/KTX2 textures, matching the container dimensions configured in `content/pod.config.ts`. After adding `public/models/pod.glb`, run `npm run make-posters` to regenerate fallback posters before building.

## Verification Scripts
Start the production server (`npx next start -p 3012`) and execute any Playwright suite:
- `npx tsx scripts/verify-m1.ts` — M1 JS/3D budgets, tier fallback, LCP element check, home responsive layout
- `npx tsx scripts/verify-m2.ts` — `/qura/pod` 4-stage scroll sequence, 5 keyboard hotspots, disabled brochure gate
- `npx tsx scripts/verify-m3.ts` — All M3 pages, recognition filter leak checks, desktop/mobile overflow
- `npx tsx scripts/verify-m4.ts` — All 4 enquiry tracks, validation errors, `.zip` rejection, honeypot, rate limit, CSV export
- `npx tsx scripts/verify-m5.ts` — WCAG 2.2 AA (`@axe-core/playwright`), SEO (`sitemap.xml`, `robots.txt`, JSON-LD, canonicals), security headers, cookie consent & GA4 gate
