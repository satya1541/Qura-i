import type { Metadata } from 'next';
import Image from 'next/image';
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
import { CertificatesGallery } from '@/components/sections/CertificatesGallery';
import {
  LedgerItem,
  MaskedReveal,
  RevealRule,
  StaggerCard,
  StaggerGroup,
} from '@/components/motion/scroll-reveal';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  const verified = getVerifiedRecognitions();
  return buildPageMetadata({
    title: pages.recognition.seo.title,
    description: pages.recognition.seo.description,
    path: '/recognition',
    ogImage: '/images/generated/insights-hero-studio.webp',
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
  const verifiedCertificates = verified.filter((item) => Boolean(item.imageSrc));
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
        visualSrc="/images/generated/insights-hero-studio.webp"
        visualAlt="ThynxAI engineering bench with precision vernier caliper, technical sheet, enclosure, and PCB"
        eyebrow={recognition.eyebrow}
        heading={recognition.heading}
        description={recognition.description}
      />

      <section
        id="certificates"
        aria-labelledby="certificates-heading"
        className="border-b border-charcoal/[0.08] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium uppercase tracking-[0.14em] text-electric">
                Accreditations &amp; Certifications
              </p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2
                id="certificates-heading"
                className="mt-3 font-heading text-2xl font-medium tracking-tight text-charcoal sm:text-3xl"
              >
                Accredited quality, AI governance, security &amp; compliance records
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
                Independently assessed management system certifications and compliance attestations held
                by Thynx AI Private Limited. Click any certificate to inspect the full document.
              </p>
            </MaskedReveal>
          </div>

          <CertificatesGallery certificates={verifiedCertificates} />
        </div>
      </section>

      <section
        id="supported-by"
        aria-labelledby="supported-by-heading"
        className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium uppercase tracking-[0.14em] text-pod-accent-text">
                {recognition.supportedBy.eyebrow}
              </p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2
                id="supported-by-heading"
                className="mt-3 font-heading text-2xl font-medium tracking-tight text-charcoal sm:text-3xl"
              >
                {recognition.supportedBy.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
                {recognition.supportedBy.description}
              </p>
            </MaskedReveal>
          </div>

          <StaggerGroup
            data-testid="supported-by-grid"
            className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {recognition.supportedBy.items.map((partner, idx) => (
              <StaggerCard key={partner.name} index={idx} className="flex">
                <div className="flex w-full flex-col justify-between rounded-2xl border border-charcoal/10 bg-surface-light p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-charcoal/20 hover:shadow-md">
                  <div className="flex h-28 items-center justify-center rounded-xl bg-surface-light px-4 py-3">
                    <Image
                      src={partner.logoSrc}
                      alt={partner.logoAlt}
                      width={partner.width}
                      height={partner.height}
                      sizes="(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 280px"
                      className="max-h-20 w-full max-w-[220px] object-contain"
                    />
                  </div>
                  <div className="mt-6 border-t border-charcoal/[0.07] pt-4">
                    <h3 className="font-heading text-base font-medium text-charcoal">
                      {partner.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-light">
                      {partner.subtitle}
                    </p>
                  </div>
                </div>
              </StaggerCard>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium uppercase tracking-[0.14em] text-electric">
                Association registry
              </p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-xl font-medium tracking-tight text-charcoal sm:text-2xl">
                Confirmed institutional &amp; ecosystem associations
              </h2>
            </MaskedReveal>
          </div>

          {verified.length === 0 ? (
            <div
              data-testid="recognition-empty-state"
              className="rounded-2xl border border-charcoal/10 bg-surface-light p-8 sm:p-10"
            >
              <h3 className="font-heading text-xl font-medium text-charcoal sm:text-2xl">
                {recognition.emptyStateTitle}
              </h3>
              <div className="mt-4">
                <PlaceholderBadge label={recognition.emptyStateBody} />
              </div>
            </div>
          ) : (
            <StaggerGroup>
              {verified.map((item, idx) => (
                <LedgerItem
                  key={item.name}
                  index={idx}
                  className="grid gap-2 py-5 sm:grid-cols-12 sm:items-center sm:gap-4"
                >
                  <div className="font-heading text-base font-medium text-charcoal sm:col-span-5">
                    {item.name}
                  </div>
                  {item.expiryDate ? (
                    <>
                      <div className="font-mono text-xs text-muted-light sm:col-span-3">
                        {`${item.certificateNumber} · ${item.issueDate}`}
                      </div>
                      <div className="text-sm text-muted-light sm:col-span-4 sm:text-right">
                        {item.issuer}
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-muted-light sm:col-span-7 sm:text-right">
                      {item.issuer}
                    </div>
                  )}
                </LedgerItem>
              ))}
            </StaggerGroup>
          )}

          <RevealRule className="mt-8" />
          <p className="pt-6 text-xs leading-relaxed text-muted-light">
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
