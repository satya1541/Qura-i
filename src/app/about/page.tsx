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
import {
  MaskedReveal,
  RevealRule,
  ScrollScrubManifesto,
  StaggerCard,
  StaggerGroup,
} from '@/components/motion/scroll-reveal';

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
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StaggerGroup className="grid gap-10 pb-12 md:grid-cols-2">
            {about.pillars.map((p, idx) => (
              <StaggerCard key={p.title} index={idx}>
                <MaskedReveal delay={idx * 0.06}>
                  <h2 className="font-heading text-2xl font-medium text-charcoal">{p.title}</h2>
                </MaskedReveal>
                <p className="mt-3 text-base leading-relaxed text-muted-light">{p.detail}</p>
                <div className="mt-4">
                  <Link
                    href={idx === 0 ? '/qura' : '/labs'}
                    className="font-mono text-xs text-electric hover:text-charcoal"
                  >
                    {idx === 0 ? 'Explore QurA-I platform →' : 'Explore Thynx Labs division →'}
                  </Link>
                </div>
              </StaggerCard>
            ))}
          </StaggerGroup>
          <RevealRule />

          {about.foundingStory && about.foundingStory.length > 0 && (
            <div className="py-14 sm:py-16">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <MaskedReveal>
                    <p className="font-heading text-xs font-medium uppercase tracking-[0.14em] text-electric">
                      Our Manifesto
                    </p>
                  </MaskedReveal>
                  <MaskedReveal delay={0.07}>
                    <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                      Founding story &amp; ecosystem vision
                    </h2>
                  </MaskedReveal>
                </div>
                <div className="lg:col-span-8">
                  <ScrollScrubManifesto
                    paragraphs={about.foundingStory}
                    className="space-y-6"
                    paragraphClassName="text-base leading-relaxed text-charcoal sm:text-xl sm:leading-relaxed"
                  />
                </div>
              </div>
            </div>
          )}
          <RevealRule />

          <div className="grid gap-8 py-12 md:grid-cols-2">
            <div>
              <MaskedReveal>
                <h2 className="font-heading text-2xl font-medium text-charcoal">
                  Engineering discipline &amp; healthcare accountability
                </h2>
              </MaskedReveal>
              <MaskedReveal delay={0.08} variant="intro">
                <p className="mt-3 text-base leading-relaxed text-muted-light">
                  Thynx AI Private Limited designs physical medical sub-centre enclosures, clinical
                  software ecosystems, and bespoke industrial IoT products under unified architectural
                  governance. Rather than separating industrial electronics from cloud workflows, one
                  company owns schematic design, embedded telemetry, and operator interfaces end to end.
                </p>
              </MaskedReveal>
            </div>
            <div>
              <MaskedReveal delay={0.06}>
                <h2 className="font-heading text-2xl font-medium text-charcoal">
                  Verification, leadership &amp; compliance transparency
                </h2>
              </MaskedReveal>
              <MaskedReveal delay={0.14} variant="intro">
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
              </MaskedReveal>
            </div>
          </div>
          <RevealRule />

          <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <p className="font-mono text-xs text-muted-light">{about.leadershipNote}</p>
            <Link
              href="/contact"
              className="font-heading text-sm font-medium text-electric transition-colors duration-150 hover:text-charcoal"
            >
              Contact Thynx AI Private Limited →
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
