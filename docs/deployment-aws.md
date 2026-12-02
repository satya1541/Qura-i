# AWS Production Deployment & Security Checklist

Target architecture for hosting **ThynxAI Ecosystem Website** (`Next.js 16 App Router`) for **Thynx AI Private Limited**.

## 1. Compute, CDN & TLS (`HTTPS`)
- [ ] **DNS & TLS:** Configure Route 53 (or Cloudflare DNS) pointing `www.thynxai.com` -> CloudFront distribution with an ACM TLS 1.2+ certificate (`us-east-1`). Redirect all HTTP (`80`) traffic to HTTPS (`443`).
- [ ] **Origin Security:** Serve Next.js SSR + API routes (`/api/v1/enquiries/[track]`, `/contact`) behind ECS Fargate / App Runner / Elastic Beanstalk (minimum Node.js 22 LTS) inside private subnets behind an Application Load Balancer. Restrict origin ALB ingress to CloudFront managed prefix lists.
- [ ] **Static Caching:** Configure CloudFront cache behavior for `/_next/static/*`, `/posters/*`, and `/images/*` with long `Cache-Control: public, max-age=31536000, immutable` headers while keeping `/api/*` and `/contact` uncached (`Cache-Control: no-store`).
- [ ] **Security Headers:** Verify Next.js baseline headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`) at the edge and add a strict `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` response policy in CloudFront.

## 2. Database (`RDS PostgreSQL` + Prisma)
- [ ] Provision **Amazon RDS for PostgreSQL** in private subnets with storage encryption (KMS) and automated daily snapshots enabled (`>= 7` day retention).
- [ ] Store `DATABASE_URL` in AWS Secrets Manager / SSM Parameter Store (never in source control).
- [ ] Apply schema cleanly from CI/CD before traffic cutover:
  ```bash
  npx prisma generate
  npx prisma db push
  ```
- [ ] Verify least-privilege database credentials (application role needs `SELECT, INSERT, UPDATE` only on `Lead` & `LeadAttachment`).

## 3. Private Upload Storage & Malware Scanning (`Amazon S3`)
- [ ] Provision a private S3 bucket (`thynxai-enquiries-uploads-prod`) with **Block All Public Access = ON**, SSE-S3 or SSE-KMS default encryption, and bucket versioning enabled.
- [ ] Update [`src/lib/upload-storage.ts`](../src/lib/upload-storage.ts) to stream validated uploads directly to S3 rather than local disk if scaling beyond a single stateless container instance.
- [ ] **ZIP Policy Gate:** Leave `UPLOAD_MALWARE_SCAN_ENABLED=false` (rejecting `.zip` files both client- and server-side) until S3 GuardDuty Malware Protection or ClamAV Lambda quarantine scanning is deployed and verified end-to-end.
- [ ] Enforce private presigned GET URLs (`<= 5 minutes` TTL) for internal engineering review; never expose raw upload keys under `/public`.

## 4. Bot Protection, Rate Limiting & Email Delivery
- [ ] Provision Cloudflare Turnstile keys (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) in production to supplement honeypot and minimum fill-time checks.
- [ ] Attach AWS WAF rate-based rules (`POST /api/v1/enquiries/*`) at CloudFront to reinforce the in-app sliding-window rate limiter across multi-instance deployments.
- [ ] Verify an Amazon SES domain identity (DKIM, SPF, DMARC) and wire [`src/lib/email.ts`](../src/lib/email.ts) to dispatch confirmation & internal team alerts to `[OWNER TO SUPPLY: Official corporate email]`.

## 5. Pre-Launch Owner Verification Signoff
- [ ] Confirm all `[OWNER TO SUPPLY]` placeholders tracked in [`docs/open-items.md`](./open-items.md) (corporate contact details, Privacy Policy, Terms & Conditions, verified recognitions, case studies, QurA-Pod dimensions/equipment specs).
- [ ] Confirm `NEXT_PUBLIC_GA_MEASUREMENT_ID` if Google Analytics 4 is desired (loads only after visitor consents via Cookie Consent Banner).
- [ ] Run full automated launch verification (`npm run check:content`, `typecheck`, `lint`, `build`, and `scripts/verify-m1.ts` through `scripts/verify-m5.ts`).
