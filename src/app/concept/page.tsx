import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getConceptContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { ConceptSequenceStage } from '@/components/3d/ConceptSequenceStage';
import { RevealBlock } from '@/components/ui/MotionPrimitives';

export async function generateMetadata(): Promise<Metadata> {
  const concept = getConceptContent();
  return buildPageMetadata({
    title: concept.seo.title,
    description: concept.seo.description,
    path: '/concept',
    ogImage: '/images/generated/pod-hero-twilight.jpg',
    siteName: 'QurA-I',
  });
}

/**
 * Interactive 3D Use-Case Concept Showcase (/concept):
 * Opens directly on the 4-stage Three.js scroll diorama followed by a full-stack breakdown.
 */
export default function ConceptPage() {
  const concept = getConceptContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-concept"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Concept', path: '/concept' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/concept#webpage`,
              url: `${baseUrl}/concept`,
              name: concept.seo.title,
              description: concept.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': getOrganizationId() },
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: concept.scrollStages.length,
                itemListElement: concept.scrollStages.map((stage, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: stage.title,
                  description: stage.summary,
                  url: `${baseUrl}${stage.productHref}`,
                })),
              },
            },
          ],
        }}
      />

      <h1 className="sr-only">
        {concept.heading} — {concept.eyebrow}
      </h1>

      <ConceptSequenceStage
        stages={concept.scrollStages}
        conceptCaption={concept.conceptCaption}
      />

      {/* 2. System-to-Field Topology breakdown */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="font-heading text-xs font-medium uppercase tracking-[0.14em] text-pod-accent-text">
              {concept.detailsSection.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight text-charcoal sm:text-4xl">
              {concept.detailsSection.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-light">
              {concept.detailsSection.description}
            </p>
          </div>

          <RevealBlock className="mt-12 grid gap-6 md:grid-cols-2">
            {concept.scrollStages.map((stage) => (
              <div
                key={stage.id}
                className="flex flex-col justify-between rounded-2xl border border-charcoal/10 bg-surface-light p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-charcoal/20 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs tabular-nums text-electric">
                      {stage.step} / 04
                    </span>
                    <span className="font-heading text-xs font-medium text-pod-accent-text">
                      {stage.productLabel}
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-xl font-medium text-charcoal">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-light">
                    {stage.summary}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-charcoal/[0.07] pt-4 text-xs leading-relaxed text-charcoal">
                    {stage.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <span className="font-heading font-semibold text-pod-accent-text" aria-hidden="true">
                          —
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <Link
                    href={stage.productHref}
                    className="inline-flex items-center gap-2 font-heading text-sm font-medium text-electric transition-colors duration-150 hover:text-charcoal"
                  >
                    <span>{stage.productLabel}</span>
                    <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </RevealBlock>
        </div>
      </section>

      {/* 3. Closing CTA */}
      <section className="bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 rounded-2xl border border-charcoal/10 bg-navy p-8 text-white sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-heading text-xs font-medium uppercase tracking-[0.14em] text-pod-accent">
                {concept.ctaSection.eyebrow}
              </p>
              <h2 className="mt-3 font-heading text-2xl font-medium tracking-tight text-white sm:text-3xl">
                {concept.ctaSection.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-dark sm:text-base">
                {concept.ctaSection.description}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href={concept.ctaSection.primaryCta.href}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy transition-colors duration-150 hover:bg-white"
              >
                <span>{concept.ctaSection.primaryCta.label}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </Link>
              <Link
                href={concept.ctaSection.secondaryCta.href}
                className="inline-flex h-11 items-center rounded-lg border border-white/15 px-5 font-heading text-sm font-medium text-white transition-colors duration-150 hover:border-pod-accent"
              >
                {concept.ctaSection.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
