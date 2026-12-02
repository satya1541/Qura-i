# Architecture & Owner Decisions Log

Updated: 2026-12-02

| # | Decision | Status | Choice | Rationale / Notes |
|---|---|---|---|---|
| 1 | Which pages get 3D? | Default active | Home hero, QurA-Pod (`/qura/pod`), Thynx Labs hero (`/labs`) | Per Agent Build Spec; QurA-Connect remains 2D/SVG product-led. |
| 2 | 3D asset approach | Confirmed (Option 1) | Real-time Three.js / R3F procedural pod from `pod.config.ts` + `public/models/pod.glb` drop-in slot | Owner chose Option 1 on 2026-12-02. |
| 3 | QurA-Pod exterior design | Confirmed | Blue/white 20-ft modular container pod (rooftop solar array, satellite dish, side UPS/power glass cabinet, interior consult + Biolight/Edge-box + lab bay) | Confirmed by owner on 2026-12-02 from reference videos in `QurA-I/`. Captioned `"Concept visualisation"` until final specs/GLB are signed off. |
| 4 | Subdomains or paths? | Default active | App Router paths (`/qura`, `/qura/pod`, `/qura/connect`, `/labs`) | Can be mapped to subdomains later via DNS/middleware without rebuild. |
| 5 | Mobile Lighthouse target on 3D pages | Default active | 90+ desktop, 80+ mobile (90+ both on non-3D pages) | Balances WebGL bundle and Core Web Vitals budgets. |
| 6 | Future CMS architecture | Open (post-M5) | Typed `/content` JSON + MDX validated by Zod in the interim | Structured for drop-in migration to custom or headless CMS after M5. |
| 7 | Email, bot protection, ZIP scanning | Default active (M4) | Provider-agnostic email interface + local log; ZIP disabled until malware scan is wired | Implemented in M4. |
| 8 | Pod & Connect accent colors | Proposed | QurA-Pod: Cyan-Teal (`#00B4D8` on dark / `#0E7490` on light); QurA-Connect: Electric Indigo-Blue (`#2F6BFF` / `#4F46E5`) | Distinct visual identities compatible with unmodified QurA-I blue/white logos (`PRD §4.3`), WCAG 2.2 AA contrast verified. |
| 9 | Company tagline & logos | Confirmed | Tagline: `"Building Intelligence. Engineering the Future."` Official QurA-I PNGs (`qura-blue.png`, `qura-white.png`) and dark ThynxAI PNG (`ThynxAI_Logo_Final@1.5x.png`) used unmodified; dark-mode ThynxAI uses text wordmark until clean light SVG arrives. | Avoids watermarked PNG in root (`Thynxai logo.png`). |
