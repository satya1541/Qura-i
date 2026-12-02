import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getQuraParentContent } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const data = getQuraParentContent();
  return { title: data.seo.title, description: data.seo.description };
}

/**
 * QurA-I Parent Product Landing Page — all 12 sections per PRD §7.1.
 */
export default function QuraParentPage() {
  const data = getQuraParentContent();

  return (
    <article className="bg-offwhite text-charcoal">
      {/* 1. Hero and product introduction */}
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
            <Image
              src="/images/logos/qura-white.png"
              alt="QurA-I — Engineering Intelligent Solutions official logo"
              width={210}
              height={58}
              className="h-10 w-auto object-contain"
            />
            <span className="font-mono text-xs text-pod-accent">{data.hero.eyebrow}</span>
          </div>

          <div className="mt-10 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="font-heading text-4xl font-medium leading-[1.08] text-white sm:text-5xl lg:text-6xl">
                {data.hero.heading}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-dark sm:text-lg">
                {data.hero.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link
                href={data.hero.primaryCta.href}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy transition-colors duration-150 hover:bg-white"
              >
                <span>{data.hero.primaryCta.label}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </Link>
              <Link
                href={data.hero.secondaryCta.href}
                className="inline-flex h-12 items-center rounded-lg border border-white/15 px-5 font-heading text-sm font-medium text-white transition-colors duration-150 hover:border-pod-accent"
              >
                {data.hero.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Healthcare challenges addressed */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-electric">{data.challenges.eyebrow}</p>
          <h2 className="mt-2 max-w-2xl font-heading text-3xl font-medium text-charcoal">
            {data.challenges.heading}
          </h2>
          <div className="mt-8 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
            {data.challenges.items.map((item, idx) => (
              <div key={item.title} className="grid gap-3 py-5 sm:grid-cols-12">
                <div className="flex items-baseline gap-3 sm:col-span-5">
                  <span className="font-mono text-xs tabular-nums text-electric">
                    0{idx + 1}
                  </span>
                  <h3 className="font-heading text-base font-medium text-charcoal">{item.title}</h3>
                </div>
                <p className="text-sm text-muted-light sm:col-span-7">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. QurA-I solution architecture */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs text-electric">{data.architecture.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.architecture.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.architecture.description}</p>
          </div>
          <div className="divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08] lg:col-span-7">
            {data.architecture.layers.map((layer) => (
              <div key={layer.layer} className="grid gap-2 py-4 sm:grid-cols-12">
                <div className="font-heading text-sm font-medium text-charcoal sm:col-span-4">
                  {layer.layer}
                </div>
                <div className="text-sm text-muted-light sm:col-span-8">{layer.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. QurA-Pod introduction */}
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs text-pod-accent">{data.podIntro.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-white">
              {data.podIntro.heading}
            </h2>
            <p className="mt-3 text-base text-muted-dark">{data.podIntro.summary}</p>
            <div className="mt-6">
              <Link
                href={data.podIntro.cta.href}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy hover:bg-white"
              >
                <span>{data.podIntro.cta.label}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-white/10">
              <Image
                src={data.podIntro.visualSrc}
                alt={data.podIntro.visualAlt}
                width={1408}
                height={768}
                loading="eager"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. QurA-Connect introduction */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-charcoal/10 shadow-sm">
              <Image
                src={data.connectIntro.visualSrc}
                alt={data.connectIntro.visualAlt}
                width={1280}
                height={720}
                loading="eager"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-5">
            <p className="font-mono text-xs text-connect-accent">{data.connectIntro.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.connectIntro.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.connectIntro.summary}</p>
            <div className="mt-6">
              <Link
                href={data.connectIntro.cta.href}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-connect-accent px-5 font-heading text-sm font-medium text-white hover:opacity-90"
              >
                <span>{data.connectIntro.cta.label}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Hybrid AI capabilities */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs text-electric">{data.hybridAi.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.hybridAi.heading}
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-base leading-relaxed text-muted-light">{data.hybridAi.description}</p>
            <div className="mt-4">
              <PlaceholderBadge label={data.hybridAi.note} />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Edge intelligence */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs text-pod-accent-text">{data.edgeIntelligence.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.edgeIntelligence.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.edgeIntelligence.description}</p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-charcoal/10">
              <Image
                src={data.edgeIntelligence.visualSrc}
                alt={data.edgeIntelligence.visualAlt}
                width={1200}
                height={900}
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Healthcare workflow capabilities */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-electric">{data.workflows.eyebrow}</p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
            {data.workflows.heading}
          </h2>
          <ol className="mt-8 grid gap-6 border-t border-charcoal/[0.08] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.workflows.steps.map((step, idx) => (
              <li key={step}>
                <span className="font-mono text-xs tabular-nums text-electric">0{idx + 1}</span>
                <p className="mt-2 text-sm font-medium text-charcoal">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 9. Deployment models */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-electric">{data.deploymentModels.eyebrow}</p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
            {data.deploymentModels.heading}
          </h2>
          <div className="mt-8 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
            {data.deploymentModels.models.map((m) => (
              <div key={m.title} className="grid gap-3 py-5 sm:grid-cols-12">
                <h3 className="font-heading text-base font-medium text-charcoal sm:col-span-4">
                  {m.title}
                </h3>
                <p className="text-sm text-muted-light sm:col-span-8">{m.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Partnerships and integrations */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-mono text-xs text-electric">{data.partnerships.eyebrow}</p>
            <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
              {data.partnerships.heading}
            </h2>
          </div>
          <PlaceholderBadge label={data.partnerships.status} />
        </div>
      </section>

      {/* 11. Case studies */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-mono text-xs text-electric">{data.caseStudies.eyebrow}</p>
            <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
              {data.caseStudies.heading}
            </h2>
          </div>
          <PlaceholderBadge label={data.caseStudies.status} />
        </div>
      </section>

      {/* 12. Enquiry CTA */}
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-pod-accent">{data.enquiry.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-white sm:text-4xl">
              {data.enquiry.heading}
            </h2>
            <p className="mt-3 text-base text-muted-dark">{data.enquiry.description}</p>
          </div>
          <Link
            href={data.enquiry.cta.href}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-lg bg-offwhite px-6 font-heading text-sm font-medium text-navy hover:bg-white"
          >
            <span>{data.enquiry.cta.label}</span>
            <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </article>
  );
}
