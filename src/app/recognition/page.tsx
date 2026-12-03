import type { Metadata } from 'next';
import Link from 'next/link';
import { getPagesContent, getVerifiedRecognitions } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  const verified = getVerifiedRecognitions();
  return buildPageMetadata({
    title: pages.recognition.seo.title,
    description: pages.recognition.seo.description,
    path: '/recognition',
    ogImage: '/images/generated/insights-hero-studio.jpg',
    siteName: 'ThynxAI',
    noIndex: verified.length === 0,
  });
}

/**
 * Recognition page strictly renders items where verificationStatus === 'Verified' && publicDisplay === true.
 * Pending, Expired, and private items remain excluded from public display (Spec M3).
 */
export default function RecognitionPage() {
  const { recognition } = getPagesContent();
  const verified = getVerifiedRecognitions();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-recognition"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Recognition', path: '/recognition' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/recognition#webpage`,
              url: `${baseUrl}/recognition`,
              name: recognition.seo.title,
              description: recognition.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': getOrganizationId() },
            },
          ],
        }}
      />
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/insights-hero-studio.jpg"
        visualAlt="ThynxAI engineering bench with precision vernier caliper, technical sheet, enclosure, and PCB"
        eyebrow={recognition.eyebrow}
        heading={recognition.heading}
        description={recognition.description}
      />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {verified.length === 0 ? (
            <div
              data-testid="recognition-empty-state"
              className="rounded-2xl border border-charcoal/10 bg-surface-light p-8 sm:p-10"
            >
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                {recognition.emptyStateTitle}
              </h2>
              <div className="mt-4">
                <PlaceholderBadge label={recognition.emptyStateBody} />
              </div>
            </div>
          ) : (
            <div className="divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
              {verified.map((item) => (
                <div key={item.name} className="grid gap-4 py-5 sm:grid-cols-12">
                  <div className="font-heading text-base font-medium text-charcoal sm:col-span-4">
                    {item.name}
                  </div>
                  <div className="text-sm text-muted-light sm:col-span-4">{item.issuer}</div>
                  <div className="font-mono text-xs text-charcoal sm:col-span-4 sm:text-right">
                    {item.certificateNumber}
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="mt-8 border-t border-charcoal/[0.08] pt-6 text-xs leading-relaxed text-muted-light">
            {recognition.complianceNote}
          </p>

          <div className="mt-6 flex flex-wrap gap-6 text-sm">
            <Link href="/about" className="font-heading font-medium text-electric hover:text-charcoal">
              About Thynx AI Private Limited →
            </Link>
            <Link href="/team" className="font-heading font-medium text-electric hover:text-charcoal">
              Leadership &amp; engineering team →
            </Link>
            <Link href="/privacy" className="font-heading font-medium text-electric hover:text-charcoal">
              Privacy &amp; data protection notice →
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
