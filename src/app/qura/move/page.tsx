import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getFormsContent, getQuraMoveContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { MoveScrollExperience } from '@/components/sections/MoveScrollExperience';
import { ProductEnquiryForm } from '@/components/forms/ProductEnquiryForm';

export async function generateMetadata(): Promise<Metadata> {
  const data = getQuraMoveContent();
  return buildPageMetadata({
    title: data.seo.title,
    description: data.seo.description,
    path: '/qura/move',
    ogImage: data.scrollExperience.posterSrc,
    siteName: 'QurA-I',
  });
}

/**
 * QurA-I Move Mobile Clinical Unit showcase page featuring a continuous scroll-scrubbed
 * exterior-to-interior video experience paired with onboard clinical zone details.
 */
export default function QuraMovePage() {
  const data = getQuraMoveContent();
  const forms = getFormsContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-navy text-white">
      <JsonLd
        id="jsonld-qura-move"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'QurA-I', path: '/qura' },
              { name: 'QurA-I Move', path: '/qura/move' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/qura/move#webpage`,
              url: `${baseUrl}/qura/move`,
              name: data.seo.title,
              description: data.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': `${baseUrl}/qura/move#product` },
            },
            {
              '@type': 'Product',
              '@id': `${baseUrl}/qura/move#product`,
              name: 'QurA-I Move',
              description: data.seo.description,
              url: `${baseUrl}/qura/move`,
              image: `${baseUrl}${data.scrollExperience.posterSrc}`,
              brand: { '@type': 'Brand', name: 'QurA-I' },
              manufacturer: { '@id': getOrganizationId() },
              category: 'Mobile Healthcare Clinic & Diagnostic Vehicle',
              isRelatedTo: [
                { '@id': `${baseUrl}/qura#product` },
                { '@id': `${baseUrl}/qura/pod#product` },
                { '@id': `${baseUrl}/qura/connect#software` },
              ],
            },
            {
              '@type': 'VideoObject',
              '@id': `${baseUrl}/qura/move#walkthrough`,
              name: data.hero.heading,
              description: data.scrollExperience.caption,
              thumbnailUrl: `${baseUrl}${data.scrollExperience.posterSrc}`,
              contentUrl: data.scrollExperience.videoSrc.startsWith('http')
                ? data.scrollExperience.videoSrc
                : `${baseUrl}${data.scrollExperience.videoSrc}`,
              duration: 'PT21S',
            },
          ],
        }}
      />

      {/* 1. Immersive Full-Viewport Scroll-Scrubbed 21s Walkthrough */}
      <MoveScrollExperience
        hero={data.hero}
        parentAssociation={data.parentAssociation}
        scrollExperience={data.scrollExperience}
      />

      {/* 2. Onboard Clinical Zones (4-Card Architectural Breakdown with Posters) */}
      <section
        id="clinical-zones"
        className="scroll-mt-16 border-t border-white/10 bg-offwhite py-16 text-charcoal sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">
              {data.clinicalZones.eyebrow}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal sm:text-4xl">
              {data.clinicalZones.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.clinicalZones.description}</p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {data.clinicalZones.zones.map((zone, idx) => {
              const poster = data.scrollExperience.chapters[idx];
              return (
                <div
                  key={zone.zone}
                  className="overflow-hidden rounded-2xl border border-charcoal/10 bg-surface-light shadow-xs"
                >
                  {poster && (
                    <div className="relative aspect-video w-full overflow-hidden bg-navy">
                      <Image
                        src={poster.posterSrc}
                        alt={poster.posterAlt}
                        fill
                        sizes="(max-width: 767px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <span className="font-mono text-xs font-medium text-pod-accent-text">
                      {zone.zone}
                    </span>
                    <h3 className="mt-2 font-heading text-xl font-medium text-charcoal">
                      {zone.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-light">
                      {zone.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Outreach & Fleet Integration */}
      <section className="border-t border-charcoal/[0.08] bg-surface-light py-16 text-charcoal sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-heading text-xs font-medium tracking-wide text-electric">
            {data.deploymentScenarios.eyebrow}
          </p>
          <h2 className="mt-2 max-w-2xl font-heading text-3xl font-medium text-charcoal">
            {data.deploymentScenarios.heading}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {data.deploymentScenarios.items.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-charcoal/10 bg-offwhite p-6"
              >
                <h3 className="font-heading text-base font-medium text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-light">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-6 border-t border-charcoal/[0.08] pt-6 text-sm">
            <Link href="/qura/pod" className="font-heading font-medium text-electric hover:text-charcoal">
              Stationary hub: QurA-Pod 20 ft × 10 ft sub-centre →
            </Link>
            <Link href="/qura/connect" className="font-heading font-medium text-electric hover:text-charcoal">
              Clinical SaaS: QurA-Connect platform →
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Specifications & Commercial Alignment */}
      <section className="border-t border-white/10 bg-navy py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-heading text-xs font-medium tracking-wide text-pod-accent">
            {data.specifications.eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-white">
            {data.specifications.heading}
          </h2>

          <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {data.specifications.rows.map((row) => (
              <div key={row.parameter} className="grid gap-3 py-4 sm:grid-cols-12">
                <dt className="font-heading text-sm font-medium text-white sm:col-span-4">
                  {row.parameter}
                </dt>
                <dd className="text-sm text-muted-dark sm:col-span-8">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 5. Deployment Enquiry Form */}
      <section
        id="move-enquiry"
        className="border-t border-charcoal/[0.08] bg-offwhite py-16 text-charcoal sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-heading text-xs font-medium tracking-wide text-electric">
              {data.enquiry.eyebrow}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.enquiry.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.enquiry.description}</p>
          </div>
          <div className="rounded-2xl border border-charcoal/10 bg-surface-light p-6 shadow-sm sm:p-8 lg:col-span-7">
            <ProductEnquiryForm track="qura-move" forms={forms} />
          </div>
        </div>
      </section>
    </article>
  );
}
