import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent, ProductContent } from '@/lib/content';
import { PodVisualShowcase } from './PodVisualShowcase';
import { LedgerItem, MaskedReveal, StaggerGroup } from '@/components/motion/scroll-reveal';

interface ProductsSectionProps {
  section: HomeContent['productsSection'];
  products: ProductContent[];
}

/**
 * Homepage Section 3: Editorial QurA-I portfolio with distinct full-bleed stages
 * for QurA-Pod (container sub-centre), QurA-Connect (real UI software), and
 * QurA-I Move (mobile clinical outreach van).
 */
export function ProductsSection({ section, products }: ProductsSectionProps) {
  const quraParent = products.find((p) => p.slug === 'qura');
  const quraPod = products.find((p) => p.slug === 'qura-pod');
  const quraConnect = products.find((p) => p.slug === 'qura-connect');
  const quraMove = products.find((p) => p.slug === 'qura-move');

  return (
    <section id="products" className="bg-offwhite">
      {/* QurA-I Parent Header Band */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <MaskedReveal>
              <p className="text-xs font-medium text-electric">{section.eyebrow}</p>
            </MaskedReveal>
            <div className="mt-4">
              <Image
                src={section.quraLogoLightSrc}
                alt={section.quraLogoAlt}
                width={240}
                height={66}
                className="h-11 w-auto object-contain sm:h-12"
              />
            </div>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-5 font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
                {section.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-light">
                {quraParent?.summary ?? section.description}
              </p>
            </MaskedReveal>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link
              href={quraParent?.href ?? '/qura'}
              className="group inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-3 font-heading text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-navy active:scale-[0.98]"
            >
              <span>{section.exploreParentLabel}</span>
              <ArrowRight strokeWidth={1.5} className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Product 1: QurA-Pod Full-Width Architectural Dark Showcase */}
      {quraPod && (
        <div className="bg-navy py-16 text-white sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <MaskedReveal>
                <div className="flex items-center gap-3">
                  <span className="font-heading text-xs font-medium tracking-wide text-pod-accent">{quraPod.name}</span>
                  <span className="h-3 w-px bg-white/15" />
                  <span className="text-xs text-muted-dark">{quraPod.parentAssociation}</span>
                </div>
              </MaskedReveal>

              <MaskedReveal delay={0.07}>
                <h3 className="mt-4 font-heading text-3xl font-medium leading-tight text-white sm:text-4xl">
                  {quraPod.heroHeadline}
                </h3>
              </MaskedReveal>

              <MaskedReveal delay={0.14} variant="intro">
                <p className="mt-4 text-base leading-relaxed text-muted-dark">
                  {quraPod.summary}
                </p>
              </MaskedReveal>

              <StaggerGroup as="ul" className="mt-6">
                {quraPod.features.map((feat, idx) => (
                  <LedgerItem key={feat} as="li" index={idx} tone="dark" className="py-3 text-sm text-muted-dark">
                    {feat}
                  </LedgerItem>
                ))}
              </StaggerGroup>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={quraPod.href}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98]"
                >
                  <span>Explore QurA-Pod</span>
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </Link>
                <Image
                  src={section.quraLogoDarkSrc}
                  alt={section.quraLogoAlt}
                  width={104}
                  height={28}
                  className="h-5 w-auto object-contain opacity-90"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <PodVisualShowcase visuals={section.podVisuals} />
            </div>
          </div>
        </div>
      )}

      {/* Product 2: QurA-Connect Clean Clinical SaaS & Real Product UI Showcase */}
      {quraConnect && (
        <div className="border-b border-charcoal/[0.08] bg-surface-light py-16 text-charcoal sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            {/* Real anonymized clinical product UI */}
            <div className="order-2 lg:order-1 lg:col-span-7">
              <div className="relative">
                <div className="group overflow-hidden rounded-xl border border-charcoal/10 bg-offwhite shadow-[0_12px_36px_rgba(11,22,48,0.08)]">
                  <Image
                    src={section.connectVisuals.primaryUiSrc}
                    alt={section.connectVisuals.primaryUiAlt}
                    width={1280}
                    height={720}
                    sizes="(max-width: 1023px) 100vw, 58vw"
                    className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                  />
                </div>
                <div className="group mt-4 overflow-hidden rounded-xl border border-charcoal/10 bg-offwhite shadow-[0_8px_24px_rgba(11,22,48,0.06)] sm:ml-auto sm:w-4/5 lg:-mt-16 lg:mr-4 lg:w-3/4">
                  <Image
                    src={section.connectVisuals.secondaryUiSrc}
                    alt={section.connectVisuals.secondaryUiAlt}
                    width={1280}
                    height={720}
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 80vw, 44vw"
                    className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                  />
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <MaskedReveal>
                <div className="flex items-center gap-3">
                  <span className="font-heading text-xs font-medium tracking-wide text-connect-accent">{quraConnect.name}</span>
                  <span className="h-3 w-px bg-charcoal/15" />
                  <span className="text-xs text-muted-light">{quraConnect.parentAssociation}</span>
                </div>
              </MaskedReveal>

              <MaskedReveal delay={0.07}>
                <h3 className="mt-4 font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
                  {quraConnect.heroHeadline}
                </h3>
              </MaskedReveal>

              <MaskedReveal delay={0.14} variant="intro">
                <p className="mt-4 text-base leading-relaxed text-muted-light">
                  {quraConnect.summary}
                </p>
              </MaskedReveal>

              <StaggerGroup as="ul" className="mt-6">
                {quraConnect.features.map((feat, idx) => (
                  <LedgerItem key={feat} as="li" index={idx} className="py-3 text-sm text-charcoal">
                    {feat}
                  </LedgerItem>
                ))}
              </StaggerGroup>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={quraConnect.href}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-connect-accent px-5 font-heading text-sm font-medium text-white transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]"
                >
                  <span>Explore QurA-Connect</span>
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </Link>
                <Image
                  src={section.quraLogoLightSrc}
                  alt={section.quraLogoAlt}
                  width={104}
                  height={28}
                  className="h-5 w-auto object-contain opacity-90"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product 3: QurA-I Move Mobile Clinical Unit Showcase */}
      {quraMove && section.moveVisuals && (
        <div className="bg-offwhite py-16 text-charcoal sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <MaskedReveal>
                <div className="flex items-center gap-3">
                  <span className="font-heading text-xs font-medium tracking-wide text-electric">{quraMove.name}</span>
                  <span className="h-3 w-px bg-charcoal/15" />
                  <span className="text-xs text-muted-light">{quraMove.parentAssociation}</span>
                </div>
              </MaskedReveal>

              <MaskedReveal delay={0.07}>
                <h3 className="mt-4 font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
                  {quraMove.heroHeadline}
                </h3>
              </MaskedReveal>

              <MaskedReveal delay={0.14} variant="intro">
                <p className="mt-4 text-base leading-relaxed text-muted-light">
                  {quraMove.summary}
                </p>
              </MaskedReveal>

              <StaggerGroup as="ul" className="mt-6">
                {quraMove.features.map((feat, idx) => (
                  <LedgerItem key={feat} as="li" index={idx} className="py-3 text-sm text-charcoal">
                    {feat}
                  </LedgerItem>
                ))}
              </StaggerGroup>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={quraMove.href}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-navy px-5 font-heading text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-electric active:scale-[0.98]"
                >
                  <span>Explore QurA-I Move</span>
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </Link>
                <Image
                  src={section.quraLogoLightSrc}
                  alt={section.quraLogoAlt}
                  width={104}
                  height={28}
                  className="h-5 w-auto object-contain opacity-90"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative">
                <div className="group overflow-hidden rounded-xl border border-charcoal/10 bg-surface-light shadow-[0_12px_36px_rgba(11,22,48,0.08)]">
                  <Image
                    src={section.moveVisuals.exteriorSrc}
                    alt={section.moveVisuals.exteriorAlt}
                    width={1280}
                    height={720}
                    sizes="(max-width: 1023px) 100vw, 58vw"
                    className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                  />
                </div>
                <div className="group mt-4 overflow-hidden rounded-xl border border-charcoal/10 bg-surface-light shadow-[0_8px_24px_rgba(11,22,48,0.06)] sm:ml-auto sm:w-4/5 lg:-mt-16 lg:mr-4 lg:w-3/4">
                  <Image
                    src={section.moveVisuals.interiorSrc}
                    alt={section.moveVisuals.interiorAlt}
                    width={1280}
                    height={720}
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 80vw, 44vw"
                    className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
