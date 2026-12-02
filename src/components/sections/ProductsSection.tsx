import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Box, Network } from 'lucide-react';
import type { HomeContent, ProductContent } from '@/lib/content';

interface ProductsSectionProps {
  section: HomeContent['productsSection'];
  products: ProductContent[];
}

/**
 * Homepage Section 3: QurA-I parent portfolio featuring official unmodified logo
 * and distinct QurA-Pod & QurA-Connect product cards (PRD §4.3, §6.2).
 */
export function ProductsSection({ section, products }: ProductsSectionProps) {
  const quraParent = products.find((p) => p.slug === 'qura');
  const quraPod = products.find((p) => p.slug === 'qura-pod');
  const quraConnect = products.find((p) => p.slug === 'qura-connect');

  return (
    <section id="products" className="bg-offwhite py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* QurA-I Parent Header Card */}
        <div className="rounded-2xl border border-surface-border-light bg-surface-light p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric">
                {section.eyebrow}
              </p>
              <div className="mt-4">
                <Image
                  src={section.quraLogoLightSrc}
                  alt={section.quraLogoAlt}
                  width={260}
                  height={72}
                  className="h-12 w-auto object-contain sm:h-14"
                />
              </div>
              <h2 className="mt-4 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
                {section.heading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-light">
                {quraParent?.summary ?? section.description}
              </p>
            </div>

            <div className="shrink-0">
              <Link
                href={quraParent?.href ?? '/qura'}
                className="inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-3 font-heading text-sm font-semibold text-white transition-colors duration-200 hover:bg-electric"
              >
                <span>{section.exploreParentLabel}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Asymmetric Dual Sub-Products: QurA-Pod vs QurA-Connect */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {quraPod && (
            <article className="flex flex-col justify-between rounded-2xl border border-pod-accent/40 bg-navy p-7 text-white shadow-lg lg:col-span-7 sm:p-9">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-pod-accent/40 bg-navy-elevated px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pod-accent">
                    <Box className="h-3.5 w-3.5" />
                    {quraPod.name}
                  </span>
                  <span className="font-mono text-[11px] text-muted-dark">
                    {quraPod.parentAssociation}
                  </span>
                </div>

                <h3 className="mt-5 font-heading text-2xl font-bold leading-snug text-white sm:text-3xl">
                  {quraPod.heroHeadline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-dark sm:text-base">
                  {quraPod.summary}
                </p>

                <ul className="mt-6 grid gap-2.5 border-t border-graphite-border pt-5 sm:grid-cols-3">
                  {quraPod.features.map((feat) => (
                    <li
                      key={feat}
                      className="rounded-lg border border-graphite-border/70 bg-navy-elevated/70 p-3 text-xs leading-relaxed text-muted-dark"
                    >
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-graphite-border pt-5">
                <div className="flex items-center gap-2.5">
                  <Image
                    src={section.quraLogoDarkSrc}
                    alt={section.quraLogoAlt}
                    width={98}
                    height={28}
                    className="h-5 w-auto object-contain opacity-90"
                  />
                </div>
                <Link
                  href={quraPod.href}
                  className="inline-flex items-center gap-2 rounded-lg bg-pod-accent px-4 py-2.5 font-heading text-sm font-semibold text-navy transition-opacity duration-200 hover:opacity-90"
                >
                  <span>Explore QurA-Pod</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          )}

          {quraConnect && (
            <article className="flex flex-col justify-between rounded-2xl border border-connect-accent/30 bg-surface-light p-7 text-charcoal shadow-sm lg:col-span-5 sm:p-9">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-connect-accent-soft px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-connect-accent">
                    <Network className="h-3.5 w-3.5" />
                    {quraConnect.name}
                  </span>
                </div>
                <p className="mt-2 font-mono text-[11px] text-muted-light">
                  {quraConnect.parentAssociation}
                </p>

                <h3 className="mt-4 font-heading text-2xl font-bold leading-snug text-charcoal">
                  {quraConnect.heroHeadline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
                  {quraConnect.summary}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-surface-border-light pt-5">
                  {quraConnect.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-charcoal">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-connect-accent" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-surface-border-light pt-5">
                <Image
                  src={section.quraLogoLightSrc}
                  alt={section.quraLogoAlt}
                  width={98}
                  height={28}
                  className="h-5 w-auto object-contain opacity-85"
                />
                <Link
                  href={quraConnect.href}
                  className="inline-flex items-center gap-2 rounded-lg bg-connect-accent px-4 py-2.5 font-heading text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-90"
                >
                  <span>Explore QurA-Connect</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
