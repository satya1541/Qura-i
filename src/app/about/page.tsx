import type { Metadata } from 'next';
import Link from 'next/link';
import { getPagesContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { RevealBlock } from '@/components/ui/MotionPrimitives';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return buildPageMetadata({
    title: pages.about.seo.title,
    description: pages.about.seo.description,
    path: '/about',
    ogImage: '/images/generated/about-engineering-lab.webp',
    siteName: 'ThynxAI',
  });
}

export default function AboutPage() {
  const { about } = getPagesContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-about"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'About Us', path: '/about' },
            ]),
            {
              '@type': 'AboutPage',
              '@id': `${baseUrl}/about#webpage`,
              url: `${baseUrl}/about`,
              name: about.seo.title,
              description: about.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              mainEntity: { '@id': getOrganizationId() },
              primaryImageOfPage: `${baseUrl}/images/generated/about-engineering-lab.webp`,
            },
          ],
        }}
      />
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/about-engineering-lab.webp"
        visualAlt="ThynxAI hardware and embedded systems prototyping laboratory bench at blue-hour lighting"
        eyebrow={about.eyebrow}
        heading={about.heading}
        description={about.description}
      />

      <section className="py-16 sm:py-24">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-b border-charcoal/[0.08] pb-12 md:grid-cols-2">
            {about.pillars.map((p, idx) => (
              <div key={p.title}>
                <h2 className="font-heading text-2xl font-medium text-charcoal">{p.title}</h2>
                <p className="mt-3 text-base leading-relaxed text-muted-light">{p.detail}</p>
                <div className="mt-4">
                  <Link
                    href={idx === 0 ? '/qura' : '/labs'}
                    className="font-mono text-xs text-electric hover:text-charcoal"
                  >
                    {idx === 0 ? 'Explore QurA-I platform →' : 'Explore Thynx Labs division →'}
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {about.foundingStory && about.foundingStory.length > 0 && (
            <div className="border-b border-charcoal/[0.08] py-12">
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                Founding story &amp; ecosystem vision
              </h2>
              <div className="mt-4 grid gap-6 md:grid-cols-3">
                {about.foundingStory.map((para) => (
                  <p key={para.slice(0, 24)} className="text-sm leading-relaxed text-muted-light sm:text-base">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-8 border-b border-charcoal/[0.08] py-12 md:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                Engineering discipline &amp; healthcare accountability
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-light">
                Thynx AI Private Limited designs physical medical sub-centre enclosures, clinical
                software ecosystems, and bespoke industrial IoT products under unified architectural
                governance. Rather than separating industrial electronics from cloud workflows, one
                company owns schematic design, embedded telemetry, and operator interfaces end to end.
              </p>
            </div>
            <div>
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                Verification, leadership &amp; compliance transparency
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-light">
                We publish product capabilities, institutional registrations, and regulatory alignment
                strictly as verified owner records are finalized. Explore our{' '}
                <Link href="/team" className="text-electric underline underline-offset-4 hover:text-charcoal">
                  leadership team
                </Link>
                , inspect{' '}
                <Link href="/technology" className="text-electric underline underline-offset-4 hover:text-charcoal">
                  core technical capabilities
                </Link>
                , or review{' '}
                <Link href="/recognition" className="text-electric underline underline-offset-4 hover:text-charcoal">
                  recognition governance
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <p className="font-mono text-xs text-muted-light">{about.leadershipNote}</p>
            <Link
              href="/contact"
              className="font-heading text-sm font-medium text-electric transition-colors duration-150 hover:text-charcoal"
            >
              Contact Thynx AI Private Limited →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </article>
  );
}
