# ThynxAI 3D Website — Agent Build Spec

Dec 2, 2026 · @Danav

## How to use this spec

Build the 3D marketing site first and defer the admin, CMS and CRM. This spec turns the ThynxAI PRD (v1.0, 01 Dec 2026) into five milestones that an AI agent can finish and verify. Where the two differ, this spec wins for the 3D build; the PRD stays the source for names, URLs, copy and compliance rules. Values marked (proposed) are defaults the owner can change.

Ground rules for the agent:

1. Work one milestone at a time. Start the next only when every done-when check passes, and show evidence for each: command output or screenshot paths.
2. Never invent product facts. Specs, certifications, partners, case studies, metrics and compatibility claims come from the owner. Where one is missing, render a visible `[OWNER TO SUPPLY]` placeholder and log it in `docs/open-items.md`.
3. Use the official QurA-I logo unmodified. Until it is supplied, use a plain text wordmark, never a redrawn logo.
4. Keep all copy and data in typed content files, never inside components.
5. Look at your own work. After each milestone, screenshot every page at 1440×900 and 390×844 with Playwright, open the images, and fix what looks wrong.
6. Commit once per milestone and keep a changelog.
7. Stop and ask the owner when work is blocked by an item under Inputs needed or Open decisions. Do not guess.

## Scope

The build covers the public websites and enquiry capture; everything that needs a login or a back office waits until the 3D site has shipped.

| Area | Status | Milestone |
| --- | --- | --- |
| Corporate site (thynxai.com) with 3D hero | Build | M1 |
| QurA-Pod page with scroll-driven 3D | Build | M2 |
| QurA-I parent page, QurA-Connect page, Thynx Labs site, Technology, About Us, Recognition, Insights, Contact | Build | M3 |
| Enquiry forms, stored leads, confirmation and notification emails | Build | M4 |
| SEO, accessibility, performance pass, staging and production deploy | Build | M5 |
| Admin dashboard, CMS and page builder, CRM screens, campaign manager, media library, roles, notification centre, WhatsApp | Deferred | After M5 |
| SRI product and website, clinical applications, patient records, firmware (PRD §3.2) | Out of scope | — |

Build one Next.js app with route groups for QurA-I (`/qura`, `/qura/pod`, `/qura/connect`) and Thynx Labs (`/labs`) (proposed). The PRD proposes subdomains; moving to them later is a routing and DNS change, not a rebuild. See Open decisions.

## Inputs needed from the owner

The agent can finish M1 with placeholders, but it cannot finish M2 to M5 without these inputs. Until each arrives, the agent uses the fallback and logs the gap.

| Input | Needed by | Fallback until supplied |
| --- | --- | --- |
| Official QurA-I logo files (SVG) | M1 | Plain text wordmark |
| Thynx AI logo (SVG) | M1 | Plain text wordmark |
| 2 to 3 reference sites for look and feel | M1 | Tokens in Art direction |
| QurA-Pod facts: dimensions, container type, equipment list, modules, deployment scenarios | M2 | `[OWNER TO SUPPLY]` placeholders |
| QurA-Pod 3D model in GLB, if one exists | M2 | Procedural pod built in code |
| QurA-Connect facts and the integrations that are verified | M3 | No compatibility claims at all |
| Thynx Labs service descriptions and any case studies | M3 | Short neutral descriptions from the PRD service list |
| Recognitions approved for public display, with their documents | M3 | Recognition page shows an empty state |
| Company contact details, social links, privacy policy and terms text | M3 | Placeholder pages marked as drafts |
| Email service, bot-protection provider and analytics IDs | M4 | Emails written to a local log |
| AWS access, domain and DNS control | M5 | Local production build only |

## Art direction and design tokens

The look is a premium deep-tech company: dark navy 3D scenes that hand off to calm off-white content sections. The PRD sets the direction (minimal, futuristic, enterprise, no excessive neon, no generic technology templates, no clutter); the values below are proposed so the agent has something concrete to build.

| Token | Value (proposed) | Use |
| --- | --- | --- |
| Deep Navy | `#0B1630` | 3D scene backgrounds, primary brand surface |
| Graphite | `#2A2F3A` | Secondary surfaces, cards on dark |
| Electric Blue | `#2F6BFF` | Accent, links, primary buttons |
| Off-white | `#F6F7F9` | Page background for content sections |
| Charcoal | `#14171C` | Body text on light |
| White | `#FFFFFF` | Body text on dark |
| QurA-Pod accent | Decide after the logo arrives | Pod page only |
| QurA-Connect accent | Decide after the logo arrives | Connect page only |

The Pod and Connect accents must differ from each other, sit well beside the QurA-I logo, and keep a visible link back to QurA-I (PRD §4.3).

Type, proposed: Sora for headings, Inter for body, JetBrains Mono for technical labels and specification values. All three are open fonts.

Motion rules:

- Each page gets one hero 3D moment. Everything else uses short reveals: 200 to 400 ms for interface changes, 600 to 900 ms for section reveals, ease `cubic-bezier(0.22, 1, 0.36, 1)`.
- Scroll-linked 3D scrubs in both directions and never traps the page scroll.
- Text and calls to action are readable before any 3D loads.
- `prefers-reduced-motion` removes camera movement and shows a still poster.

Visual identities:

- **QurA-Pod** is physical and architectural: matte materials, real-world proportions, soft studio lighting.
- **QurA-Connect** is abstract and product-led: flat diagrams, dashboard mockups, connection graphics. No 3D scene.
- **Thynx Labs** is hardware and engineering: PCB, traces, components, measured callouts.
- Do not use Aam Aadmi Mohalla Clinic imagery, government clinic templates or generic clinic photography (PRD §5.2).

## 3D experience spec

3D is used where it explains the product: the homepage hero, the QurA-Pod page and the Thynx Labs hero. Every other page is 2D with light motion. This is an assumption the owner should confirm (see Open decisions).

| Page | 3D moment | Interaction |
| --- | --- | --- |
| Home hero | The QurA-Pod modules assemble into a pod on load, then the camera drifts and the scene hands off to the product section | Pointer parallax on desktop; scroll scrubs the hand-off |
| QurA-Pod | Scroll sequence in four stages: exterior, exploded infrastructure view, interior consultation room, deployment scenario | Scroll scrubs the camera and the module separation; a separate orbit viewer with hotspots |
| Thynx Labs hero | A procedural PCB with traces lighting up, then zooming into a component | Scroll-linked zoom; hover highlights a component label |
| QurA-Connect | No 3D scene: animated SVG diagrams of the integration architecture | Hover and scroll reveals |
| QurA-I, Technology, About, Recognition, Insights, Contact | No 3D scene | Standard reveals |

Interaction rules:

- Scroll-linked scenes use GSAP ScrollTrigger to drive the camera and model transforms, with Lenis for smooth scrolling.
- Drag-to-orbit is allowed only inside the Pod orbit viewer. It never captures vertical page scroll, including on touch.
- Every hotspot is keyboard focusable and has a text label.
- Pause rendering when the canvas is off screen or the tab is hidden.

Asset approach:

1. **Procedural first.** Build the pod in code from one config file (`pod.config.ts`) holding its dimensions and module list, so supplied dimensions drop straight in. Use physically based materials and a generated studio environment (drei `Environment` with lightformers), so no HDR file is needed.
2. **GLB slot.** If `public/models/pod.glb` exists, load it instead of the procedural model, with no code change. Compress supplied models with glTF-Transform (Meshopt, WebP or KTX2 textures) before use.
3. **Concept label.** Caption any 3D view of a product that is not yet built to final design as "Concept visualisation", in line with the PRD principle that imagery must reflect real capability.
4. **Reuse.** The home hero and the Pod page share one pod model and one material set.

Capability tiers. Detect WebGL2 support and device class (GPU tier, memory, `saveData`) before mounting the canvas:

| Tier | Condition | Behaviour |
| --- | --- | --- |
| High | WebGL2, desktop GPU | Full scene, shadows, post-processing |
| Mid | WebGL2, mobile or integrated GPU | Lower pixel ratio, no post-processing, simpler shadows |
| Static | No WebGL2, low-end device, `saveData`, or reduced motion | No canvas. Pre-rendered poster images with a CSS fade; all content still readable |

Generate the poster images with a script that screenshots each scene at fixed camera positions (`scripts/make-posters`), so they always match the 3D version. Load the canvas after first paint; the poster or the headline is the Largest Contentful Paint element, never the canvas.

## Stack, structure and content model

Keep the PRD stack (Next.js, React, TypeScript, Tailwind, Framer Motion, PostgreSQL, Prisma, AWS) and add the 3D and test layers below.

| Layer | Choice | Note |
| --- | --- | --- |
| App | Next.js App Router, TypeScript, Tailwind CSS | From the PRD |
| 3D | Three.js through React Three Fiber and drei | Post-processing on the High tier only |
| Scroll and motion | GSAP ScrollTrigger, Lenis, Framer Motion | Framer Motion for interface transitions, as in the PRD |
| Content | Typed JSON and MDX in `/content`, validated with Zod | Shaped so a headless CMS can replace it later |
| Forms | React Hook Form, Zod, Next.js route handlers | Stored with Prisma in PostgreSQL |
| Tests | Playwright, Lighthouse CI, axe | Run in CI on every milestone |
| Hosting | AWS with CloudFront, as in the PRD | Set up in M5 once access is supplied |

Repository layout:

```
/app            routes: /, /qura, /qura/pod, /qura/connect, /labs,
                /technology, /about, /recognition, /insights, /contact
/components/ui  shared interface components
/components/3d  scenes, loaders, tier detection, posters
/content        JSON and MDX content, one file per entity
/public/models  optional GLB files (pod.glb)
/public/posters generated scene posters
/scripts        make-posters, optimise-glb, content checks
/docs           open-items.md, decisions.md
```

Content entities (simplified from PRD §12):

| Entity | Key fields | Rule |
| --- | --- | --- |
| Product | name, slug, summary, features, specifications, applications, documents, SEO, status | Only QurA-I, QurA-Pod and QurA-Connect exist |
| Service | title, description, capabilities, deliverables, stages, CTA, SEO, related case studies | The 12 Thynx Labs categories in PRD §8.1 |
| Recognition | name, category, issuer, certificate number, issue and expiry dates, verification status, public display | Render only when status is Verified and public display is on |
| Post | title, author, category, tags, date, SEO, body | MDX in `/content/insights` |
| Promo | heading, text, CTA label and URL, start and end date, active | One slot on the Labs page, read from a file for now |

## Milestones and done-when checks

Five milestones, in order. A milestone is done only when every box can be ticked with evidence. "Budgets" means the table in the next section.

### M1. Foundation and homepage

- [ ] `build`, `lint` and `typecheck` pass with no errors
- [ ] Design tokens live in one file; no hard-coded colours in components
- [ ] Navigation matches PRD §6.1 (Home, Products with QurA-I, QurA-Pod and QurA-Connect, Thynx Labs, Technology, About Us, Recognition, Insights, Contact) and the footer matches PRD §6.2 Section 9
- [ ] Homepage has all nine sections from PRD §6.2, with copy read from content files
- [ ] Hero is the 3D pod assembly, with the three capability tiers working
- [ ] Forcing the Static tier, and enabling reduced motion, each mount no canvas and show the poster
- [ ] A search of the whole repo for "SRI" as a product reference returns nothing
- [ ] Home meets Budgets; the Largest Contentful Paint element is not the canvas; no console errors
- [ ] Screenshots at 1440×900 and 390×844 reviewed; no horizontal scroll at 390 wide

### M2. QurA-Pod page

- [ ] All 13 sections from PRD §7.2 are present, in order
- [ ] The procedural pod is built from `pod.config.ts`; dropping a stand-in `pod.glb` into `public/models` replaces it with no code change
- [ ] The four-stage scroll sequence scrubs forward and backward without jumps; each stage has a poster fallback
- [ ] The orbit viewer has at least three keyboard-focusable hotspots and never traps page scroll
- [ ] Scenes carry the "Concept visualisation" caption unless the owner has confirmed the design
- [ ] The technical specifications table renders from content, with `[OWNER TO SUPPLY]` where a value is unknown
- [ ] The brochure download slot exists and is disabled until a file is supplied
- [ ] The page meets Budgets

### M3. Remaining pages

- [ ] QurA-I parent page has the 12 sections in PRD §7.1; QurA-Connect has the 12 sections in PRD §7.3
- [ ] QurA-Connect looks clearly different from QurA-Pod, shows the QurA-I association, and has no 3D scene
- [ ] QurA-Connect makes no third-party compatibility claim that is not in verified content
- [ ] Thynx Labs shows the 12 service categories from PRD §8.1, one page per service, a promo slot read from a file, and the PCB hero
- [ ] Technology, About Us, Recognition, Insights, Contact, Privacy and Terms pages exist; placeholder legal text is marked as a draft
- [ ] Recognition page renders only items that are Verified and public, tested with fixture data that includes unverified and expired items
- [ ] No page uses the words "HIPAA Certified" or presents CE marking as a company certification

### M4. Enquiry capture

- [ ] The Labs form has the seven steps in PRD §8.3, with validation and budget and timeline options read from a content file
- [ ] Separate enquiry forms exist for QurA-I, QurA-Pod and QurA-Connect, each with its own fields
- [ ] A submission stores a record with a unique enquiry ID, sends a confirmation email and an internal notification, shows a confirmation page and fires a conversion event
- [ ] Uploads accept PDF, JPG, PNG, DOC and DOCX up to 20 MB (configurable), with type and size checks on the server and private storage; ZIP is accepted only once malware scanning is configured
- [ ] Bot protection, rate limiting and a mandatory privacy consent are in place; no form asks for patient health data
- [ ] A Playwright test covers every form, including failure paths
- [ ] A script exports stored leads to CSV, standing in for the CRM until it is built

### M5. Hardening and launch

- [ ] Every page has its own title, description, canonical URL and Open Graph image; `sitemap.xml`, `robots.txt` and structured data (Organization, Product) are generated
- [ ] axe reports no critical or serious issues on any page; every page works by keyboard; every 3D scene has a text alternative
- [ ] Lighthouse CI enforces Budgets on every page
- [ ] GA4 and a cookie consent banner are in place; conversion events fire
- [ ] Staging and production deploy on AWS over HTTPS; no secrets in the repo; environment variables documented
- [ ] A person has reviewed the security of uploads, forms and deployment before production
- [ ] README, architecture notes and a content-editing guide are written; `docs/open-items.md` lists every remaining placeholder

## Budgets

The PRD asks for Lighthouse 90+ on key public pages; heavy 3D makes that hard on phones, so the 3D pages get a separate mobile target. Everything marked (proposed) is a default for the owner to confirm.

| Budget | Target | Source |
| --- | --- | --- |
| Lighthouse performance, pages without 3D | 90+ on mobile and desktop | PRD §16 |
| Lighthouse performance, pages with 3D | 90+ on desktop, 80+ on mobile | Proposed; relaxes the PRD on mobile |
| Largest Contentful Paint | 2.5 s or less | Core Web Vitals "good" threshold |
| Interaction to Next Paint | 200 ms or less | Core Web Vitals "good" threshold |
| Cumulative Layout Shift | 0.1 or less | Core Web Vitals "good" threshold |
| JavaScript before the 3D chunk loads | 200 KB gzip or less | Proposed |
| 3D code chunk (Three.js and scene code) | 500 KB gzip or less, loaded after first paint | Proposed |
| 3D assets per page | 3 MB or less transferred | Proposed |
| Triangles on screen | 150,000 or less on High; 50,000 or less on Mid | Proposed |
| Draw calls per frame | 100 or less | Proposed |
| Accessibility | WCAG 2.2 AA | PRD §16 |
| Browsers | Latest Chrome, Safari, Edge and Firefox | PRD §16 |

Triangle and draw-call counts are checked in CI from the renderer's own statistics, because a headless browser cannot give a trustworthy frame rate. Frame rate (60 fps on a mid-range laptop, 30 fps or more on a mid-range phone, both proposed) is checked by hand on the owner's reference devices before launch.

## Content and compliance rules from the PRD

These rules are not negotiable; the agent checks them in every milestone.

- The SRI product must not appear in any navigation, content block or product listing (PRD §3.2, §6.1).
- The QurA-I logo is used without modification. QurA-Pod and QurA-Connect keep distinct identities and a visible QurA-I association (PRD §4.3).
- Thynx Labs is an engineering division of Thynx AI Private Limited, never a separate legal entity (PRD §4.3).
- HIPAA is a legal framework, not a certification: never show a "HIPAA Certified" claim or logo. CE marking is not a company certification. Institution logos need authorisation. CMMI Level 3 appears only after a completed, authorised appraisal (PRD §9, Module 10).
- Publish a technology capability only if the company has the expertise. Show only verified milestones, deployments, partnerships and case studies (PRD §6.2).
- Claim no compatibility with any third-party platform unless the integration is built or verified (PRD §7.3).
- Enquiry forms must not collect patient health records. Privacy consent is mandatory, and Indian data-protection requirements apply (PRD §14).

Use these headlines and taglines word for word:

| Where | Text |
| --- | --- |
| Company tagline | Building Intelligence. Engineering the Future. |
| QurA-Pod hero | Healthcare Infrastructure. Reimagined for Every Last Mile. |
| QurA-Connect hero | Connect Healthcare. Amplify Intelligence. |
| Thynx Labs hero | From Concept to Prototype to Product. |
| Homepage closing section | Have an Idea? Let's Engineer It. |

The PRD also gives supporting descriptions for the Pod, Connect and Labs heroes (§5.2, §5.3); copy them from there.

## Deferred scope and open decisions

The PRD's admin platform is real work, but it is large and security-sensitive, so it is a second project that starts after M5.

| Deferred module (PRD §9) | Interim until it is built |
| --- | --- |
| Admin dashboard, roles and permissions, audit logs, product, blog, recognition and system-settings managers | Content edited in files by a developer or the build agent |
| CMS and page builder | Typed content files shaped for a later CMS |
| Lead CRM screens | Leads stored in the database; CSV export script |
| Campaign manager | One promo slot read from a file |
| Media library, SEO manager, analytics dashboard | Files in the repo; GA4 and Search Console directly |
| Notification centre, WhatsApp Business, integrations manager | Email only |

Decisions the owner should make. Each has a default the agent will use if there is no answer.

1. **Which pages get 3D?** Default: home hero, QurA-Pod and Thynx Labs hero.
2. **Where do 3D assets come from?** Default: procedural now, owner GLB later.
3. **Subdomains or paths?** Default: paths. The PRD proposes `pod.qura.thynxai.com`, a three-level subdomain that needs a wildcard certificate and splits search authority across hosts.
4. **Mobile score on 3D pages: 80 or 90?** Default: 80 on mobile, 90 on desktop.
5. **CMS later: headless or custom?** The PRD leaves this open (§11.1). No default; decide before the admin project starts.
6. **Email provider, bot-protection provider and ZIP malware scanning.** Default: a provider-agnostic interface with a local log, and ZIP uploads off until scanning exists.
7. **Pod and Connect accent colours.** Decide once the QurA-I logo is supplied.
