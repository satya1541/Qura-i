import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getFormsContent, getQuraConnectContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { ConnectTopologyStage } from '@/components/3d/ConnectTopologyStage';
import { ProductEnquiryForm } from '@/components/forms/ProductEnquiryForm';
import {
  LedgerItem,
  MaskedReveal,
  RevealRule,
  StaggerCard,
  StaggerGroup,
} from '@/components/motion/scroll-reveal';

export async function generateMetadata(): Promise<Metadata> {
  const data = getQuraConnectContent();
  return buildPageMetadata({
    title: data.seo.title,
    description: data.seo.description,
    path: '/qura/connect',
    ogImage: '/images/product/qura-dashboard-ui.webp',
    ogImageWidth: 1400,
    ogImageHeight: 788,
    siteName: 'QurA-I',
  });
}

/**
 * QurA-Connect Landing Page — all 12 sections per PRD §7.3.
 * Visually distinct light/indigo product-led layout featuring an interactive 3D API topology stage.
 */
export default function QuraConnectPage() {
  const data = getQuraConnectContent();
  const forms = getFormsContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-surface-light text-charcoal">
      <JsonLd
        id="jsonld-qura-connect"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'QurA-I', path: '/qura' },
              { name: 'QurA-Connect', path: '/qura/connect' },
            ]),
            {
              '@type': 'WebApplication',
              '@id': `${baseUrl}/qura/connect#software`,
              name: 'QurA-Connect',
              description: data.seo.description,
              url: `${baseUrl}/qura/connect`,
              applicationCategory: 'HealthApplication',
              operatingSystem: 'Web browser',
              browserRequirements: 'Requires modern web browser',
              image: `${baseUrl}/images/product/qura-dashboard-ui.webp`,
              screenshot: data.overview.screens.map((s) => `${baseUrl}${s.src}`),
              featureList: [
                'Non-disruptive integration alongside existing provider workflows',
                'Hybrid AI and cloud workflow orchestration',
                'Provider consultation, triage, and monitoring interfaces',
              ],
              provider: { '@id': getOrganizationId() },
              isPartOf: { '@id': getWebsiteId() },
            },
            {
              '@type': 'Product',
              '@id': `${baseUrl}/qura/connect#product`,
              name: 'QurA-Connect',
              description: data.seo.description,
              url: `${baseUrl}/qura/connect`,
              image: `${baseUrl}/images/product/qura-dashboard-ui.webp`,
              brand: { '@type': 'Brand', name: 'QurA-I' },
              manufacturer: { '@id': getOrganizationId() },
              category: 'Clinical Healthcare SaaS & Operations Software',
              isRelatedTo: [
                { '@id': `${baseUrl}/qura#product` },
                { '@id': `${baseUrl}/qura/pod#product` },
              ],
            },
          ],
        }}
      />
      {/* 1. Hero (light clinical SaaS aesthetic — deliberately distinct from QurA-Pod's dark hardware look) */}
      <EditorialHero
        variant="light"
        visualSrc="/images/generated/connect-hero-studio.webp"
        visualAlt="Clinical workstation monitor beside a compact white and cyan ThynxAI edge bridge on an off-white desk"
        topSlot={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/qura"
              className="inline-flex items-center gap-3 text-xs text-muted-light transition-colors duration-150 hover:text-charcoal"
            >
              <Image
                src="/images/logos/qura-blue.webp"
                alt="QurA-I official logo"
                width={116}
                height={32}
                className="h-6 w-auto object-contain"
              />
              <span className="h-3.5 w-px bg-charcoal/15" />
              <span>{data.parentAssociation}</span>
            </Link>
            <span className="font-heading text-xs font-medium tracking-wide text-connect-accent">{data.hero.eyebrow}</span>
          </div>
        }
        eyebrow="Clinical SaaS & Interoperability"
        heading={data.hero.heading}
        description={data.hero.description}
        actions={
          <>
            <a
              href={data.hero.primaryCta.href}
              className="group inline-flex h-12 items-center gap-2 rounded-lg bg-connect-accent px-5 font-heading text-sm font-medium text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98]"
            >
              <span>{data.hero.primaryCta.label}</span>
              <ArrowRight strokeWidth={1.5} className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </a>
            <a
              href={data.hero.secondaryCta.href}
              className="inline-flex h-12 items-center rounded-lg border border-charcoal/15 bg-surface-light px-5 font-heading text-sm font-medium text-charcoal transition-colors duration-150 hover:border-connect-accent"
            >
              {data.hero.secondaryCta.label}
            </a>
          </>
        }
      />

      {/* 2. SaaS ecosystem overview + real UI product screens */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">{data.overview.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                {data.overview.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-base text-muted-light">{data.overview.description}</p>
            </MaskedReveal>
          </div>

          <StaggerGroup className="mt-10 grid gap-8 lg:grid-cols-2">
            {data.overview.screens.map((screen, idx) => (
              <StaggerCard key={screen.caption} index={idx}>
                <figure className="space-y-2.5">
                  <div className="overflow-hidden rounded-xl border border-charcoal/10 bg-offwhite shadow-[0_8px_24px_rgba(11,22,48,0.06)]">
                    <Image
                      src={screen.src}
                      alt={screen.alt}
                      width={1400}
                      height={788}
                      sizes="(max-width: 1023px) 100vw, 50vw"
                      className="h-auto w-full object-cover"
                    />
                  </div>
                  <figcaption className="font-mono text-xs text-muted-light">
                    {screen.caption}
                  </figcaption>
                </figure>
              </StaggerCard>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 3. Existing healthcare provider integration */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MaskedReveal>
            <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">
              {data.providerIntegration.eyebrow}
            </p>
          </MaskedReveal>
          <MaskedReveal delay={0.07}>
            <h2 className="mt-2 max-w-2xl font-heading text-3xl font-medium text-charcoal">
              {data.providerIntegration.heading}
            </h2>
          </MaskedReveal>
          <StaggerGroup className="mt-8">
            {data.providerIntegration.points.map((pt, idx) => (
              <LedgerItem key={pt.title} index={idx} className="grid gap-3 py-5 sm:grid-cols-12">
                <h3 className="font-heading text-base font-medium text-charcoal sm:col-span-4">
                  {pt.title}
                </h3>
                <p className="text-sm text-muted-light sm:col-span-8">{pt.detail}</p>
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 4. API architecture (Interactive Three.js 3D integration topology with 2D SVG fallback) */}
      <section id="api-architecture" className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">{data.apiArchitecture.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                {data.apiArchitecture.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-2 text-base text-muted-light">{data.apiArchitecture.description}</p>
            </MaskedReveal>
          </div>
          <ConnectTopologyStage nodes={data.apiArchitecture.nodes} />
        </div>
      </section>

      {/* 5. Interoperability capabilities */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">
                {data.interoperability.eyebrow}
              </p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                {data.interoperability.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-sm text-muted-light">{data.interoperability.warningNote}</p>
            </MaskedReveal>
          </div>
          <p className="max-w-sm rounded-lg border border-charcoal/10 bg-surface-light px-4 py-3 font-mono text-xs text-charcoal">
            {data.interoperability.verifiedPlatforms}
          </p>
        </div>
      </section>

      {/* 6. Healthcare workflow integration */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MaskedReveal>
            <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">
              {data.workflowIntegration.eyebrow}
            </p>
          </MaskedReveal>
          <MaskedReveal delay={0.07}>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.workflowIntegration.heading}
            </h2>
          </MaskedReveal>
          <RevealRule className="mt-8" />
          <StaggerGroup className="grid gap-6 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.workflowIntegration.steps.map((s, idx) => (
              <StaggerCard key={s.step} index={idx}>
                <span className="font-mono text-xs tabular-nums text-connect-accent">{s.step}</span>
                <h3 className="mt-2 font-heading text-base font-medium text-charcoal">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-light">{s.detail}</p>
              </StaggerCard>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 7. Hybrid AI capabilities */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">{data.hybridAi.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                {data.hybridAi.heading}
              </h2>
            </MaskedReveal>
          </div>
          <MaskedReveal delay={0.12} variant="intro" className="lg:col-span-7">
            <p className="text-base leading-relaxed text-muted-light">
              {data.hybridAi.description}
            </p>
          </MaskedReveal>
        </div>
        <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealRule />
          <div className="flex flex-wrap gap-6 pt-6 text-sm">
            <Link href="/qura/pod" className="font-heading font-medium text-connect-accent hover:text-charcoal">
              Hardware pairing: QurA-Pod container unit →
            </Link>
            <Link href="/qura/move" className="font-heading font-medium text-connect-accent hover:text-charcoal">
              Mobile unit: QurA-I Move clinical van →
            </Link>
            <Link href="/technology" className="font-heading font-medium text-connect-accent hover:text-charcoal">
              Review Hybrid AI &amp; cloud engineering capabilities →
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Subscription and deployment models */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MaskedReveal>
            <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">
              {data.subscriptionModels.eyebrow}
            </p>
          </MaskedReveal>
          <MaskedReveal delay={0.07}>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.subscriptionModels.heading}
            </h2>
          </MaskedReveal>
          <StaggerGroup className="mt-8">
            {data.subscriptionModels.tiers.map((t, idx) => (
              <LedgerItem key={t.name} index={idx} className="grid gap-3 py-4 sm:grid-cols-12 sm:items-center">
                <span className="font-heading text-base font-medium text-charcoal sm:col-span-5">{t.name}</span>
                <span className="font-mono text-xs text-muted-light sm:col-span-7 sm:text-right">{t.detail}</span>
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 9. Partner ecosystem / Traction */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">{data.partnerEcosystem.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
                {data.partnerEcosystem.heading}
              </h2>
            </MaskedReveal>
          </div>
          <p className="rounded-lg border border-connect-accent/25 bg-connect-accent-soft px-4 py-2.5 font-mono text-xs font-medium text-connect-accent">
            {data.partnerEcosystem.status}
          </p>
        </div>
      </section>

      {/* 10. Integration use cases */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MaskedReveal>
            <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">{data.useCases.eyebrow}</p>
          </MaskedReveal>
          <MaskedReveal delay={0.07}>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.useCases.heading}
            </h2>
          </MaskedReveal>
          <StaggerGroup className="mt-8">
            {data.useCases.items.map((u, idx) => (
              <LedgerItem key={u.title} index={idx} className="grid gap-3 py-4 sm:grid-cols-12">
                <h3 className="font-heading text-base font-medium text-charcoal sm:col-span-5">
                  {u.title}
                </h3>
                <p className="text-sm text-muted-light sm:col-span-7">{u.detail}</p>
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 11. Technical documentation */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">{data.documentation.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
                {data.documentation.heading}
              </h2>
            </MaskedReveal>
          </div>
          <p className="rounded-lg border border-charcoal/10 bg-surface-light px-4 py-2.5 font-mono text-xs text-muted-light">
            {data.documentation.status}
          </p>
        </div>
      </section>

      {/* 12. Partnership enquiry */}
      <section id="connect-enquiry" className="bg-connect-accent py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-white/85">{data.enquiry.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-white sm:text-4xl">
                {data.enquiry.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-base text-white/85">{data.enquiry.description}</p>
            </MaskedReveal>
          </div>
          <div className="lg:col-span-7">
            <ProductEnquiryForm track="qura-connect" forms={forms} />
          </div>
        </div>
      </section>
    </article>
  );
}
