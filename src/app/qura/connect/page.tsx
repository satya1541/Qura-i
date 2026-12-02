import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getQuraConnectContent } from '@/lib/content';
import { ConnectArchitectureSvg } from '@/components/ui/ConnectArchitectureSvg';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const data = getQuraConnectContent();
  return { title: data.seo.title, description: data.seo.description };
}

/**
 * QurA-Connect Landing Page — all 12 sections per PRD §7.3.
 * Visually distinct light/indigo product-led layout with ZERO 3D canvas.
 */
export default function QuraConnectPage() {
  const data = getQuraConnectContent();

  return (
    <article className="bg-surface-light text-charcoal">
      {/* 1. Hero (light clinical SaaS aesthetic — deliberately distinct from QurA-Pod's dark hardware look) */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-charcoal/[0.08] pb-5">
            <Link
              href="/qura"
              className="inline-flex items-center gap-3 text-xs text-muted-light hover:text-charcoal"
            >
              <Image
                src="/images/logos/qura-blue.png"
                alt="QurA-I official logo"
                width={116}
                height={32}
                className="h-6 w-auto object-contain"
              />
              <span className="h-3.5 w-px bg-charcoal/15" />
              <span>{data.parentAssociation}</span>
            </Link>
            <span className="font-mono text-xs text-connect-accent">{data.hero.eyebrow}</span>
          </div>

          <div className="mt-10 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="font-heading text-4xl font-medium leading-[1.08] text-charcoal sm:text-5xl lg:text-6xl">
                {data.hero.heading}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-light sm:text-lg">
                {data.hero.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <a
                href={data.hero.primaryCta.href}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-connect-accent px-5 font-heading text-sm font-medium text-white hover:opacity-90"
              >
                <span>{data.hero.primaryCta.label}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </a>
              <a
                href={data.hero.secondaryCta.href}
                className="inline-flex h-12 items-center rounded-lg border border-charcoal/15 bg-surface-light px-5 font-heading text-sm font-medium text-charcoal hover:border-connect-accent"
              >
                {data.hero.secondaryCta.label}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SaaS ecosystem overview + real UI product screens */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-connect-accent">{data.overview.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.overview.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.overview.description}</p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {data.overview.screens.map((screen) => (
              <figure key={screen.caption} className="space-y-2.5">
                <div className="overflow-hidden rounded-xl border border-charcoal/10 bg-offwhite shadow-[0_8px_24px_rgba(11,22,48,0.06)]">
                  <Image
                    src={screen.src}
                    alt={screen.alt}
                    width={1280}
                    height={720}
                    loading="eager"
                    className="h-auto w-full object-cover"
                  />
                </div>
                <figcaption className="font-mono text-xs text-muted-light">
                  {screen.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Existing healthcare provider integration */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-connect-accent">
            {data.providerIntegration.eyebrow}
          </p>
          <h2 className="mt-2 max-w-2xl font-heading text-3xl font-medium text-charcoal">
            {data.providerIntegration.heading}
          </h2>
          <div className="mt-8 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
            {data.providerIntegration.points.map((pt) => (
              <div key={pt.title} className="grid gap-3 py-5 sm:grid-cols-12">
                <h3 className="font-heading text-base font-medium text-charcoal sm:col-span-4">
                  {pt.title}
                </h3>
                <p className="text-sm text-muted-light sm:col-span-8">{pt.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. API architecture (Interactive 2D SVG diagram) */}
      <section id="api-architecture" className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="font-mono text-xs text-connect-accent">{data.apiArchitecture.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.apiArchitecture.heading}
            </h2>
            <p className="mt-2 text-base text-muted-light">{data.apiArchitecture.description}</p>
          </div>
          <ConnectArchitectureSvg nodes={data.apiArchitecture.nodes} />
        </div>
      </section>

      {/* 5. Interoperability capabilities (zero unverified compatibility claims) */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-connect-accent">
              {data.interoperability.eyebrow}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.interoperability.heading}
            </h2>
            <p className="mt-3 text-sm text-muted-light">{data.interoperability.warningNote}</p>
          </div>
          <PlaceholderBadge label={data.interoperability.verifiedPlatforms} />
        </div>
      </section>

      {/* 6. Healthcare workflow integration */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-connect-accent">
            {data.workflowIntegration.eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
            {data.workflowIntegration.heading}
          </h2>
          <div className="mt-8 grid gap-6 border-t border-charcoal/[0.08] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.workflowIntegration.steps.map((s) => (
              <div key={s.step}>
                <span className="font-mono text-xs tabular-nums text-connect-accent">{s.step}</span>
                <h3 className="mt-2 font-heading text-base font-medium text-charcoal">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-light">{s.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Hybrid AI capabilities */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs text-connect-accent">{data.hybridAi.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.hybridAi.heading}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-muted-light lg:col-span-7">
            {data.hybridAi.description}
          </p>
        </div>
      </section>

      {/* 8. Subscription and deployment models */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-connect-accent">
            {data.subscriptionModels.eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
            {data.subscriptionModels.heading}
          </h2>
          <div className="mt-8 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
            {data.subscriptionModels.tiers.map((t) => (
              <div key={t.name} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
                <span className="font-heading text-base font-medium text-charcoal">{t.name}</span>
                <PlaceholderBadge label={t.detail} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Partner ecosystem */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-mono text-xs text-connect-accent">{data.partnerEcosystem.eyebrow}</p>
            <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
              {data.partnerEcosystem.heading}
            </h2>
          </div>
          <PlaceholderBadge label={data.partnerEcosystem.status} />
        </div>
      </section>

      {/* 10. Integration use cases */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-connect-accent">{data.useCases.eyebrow}</p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
            {data.useCases.heading}
          </h2>
          <div className="mt-8 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
            {data.useCases.items.map((u) => (
              <div key={u.title} className="grid gap-3 py-4 sm:grid-cols-12">
                <h3 className="font-heading text-base font-medium text-charcoal sm:col-span-5">
                  {u.title}
                </h3>
                <p className="text-sm text-muted-light sm:col-span-7">{u.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Technical documentation */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-mono text-xs text-connect-accent">{data.documentation.eyebrow}</p>
            <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
              {data.documentation.heading}
            </h2>
          </div>
          <PlaceholderBadge label={data.documentation.status} />
        </div>
      </section>

      {/* 12. Partnership enquiry */}
      <section id="connect-enquiry" className="bg-connect-accent py-16 text-white sm:py-24">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-white/80">{data.enquiry.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-white sm:text-4xl">
              {data.enquiry.heading}
            </h2>
            <p className="mt-3 text-base text-white/85">{data.enquiry.description}</p>
          </div>
          <Link
            href={data.enquiry.cta.href}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-lg bg-surface-light px-6 font-heading text-sm font-medium text-connect-accent hover:bg-white"
          >
            <span>{data.enquiry.cta.label}</span>
            <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </article>
  );
}
