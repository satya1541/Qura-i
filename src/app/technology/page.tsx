import type { Metadata } from 'next';
import Link from 'next/link';
import { getHomeContent, getPagesContent } from '@/lib/content';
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
  LedgerItem,
  MaskedReveal,
  RevealRule,
  StaggerGroup,
  StaggerTableBody,
  StaggerTableRow,
} from '@/components/motion/scroll-reveal';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return buildPageMetadata({
    title: pages.technology.seo.title,
    description: pages.technology.seo.description,
    path: '/technology',
    ogImage: '/images/generated/tech-edge-rack.webp',
    siteName: 'ThynxAI',
  });
}

const CAPABILITY_ROUTES: Record<string, { label: string; href: string }> = {
  'Artificial Intelligence': { label: 'QurA-I Hybrid Clinical Workflows', href: '/qura' },
  'Hybrid AI': { label: 'QurA-Connect SaaS Layer', href: '/qura/connect' },
  'Edge Computing': { label: 'Edge AI Development', href: '/labs/edge-ai-development' },
  'IoT and AIoT': { label: 'IoT & AIoT Product Development', href: '/labs/iot-aiot-product-development' },
  'Embedded Systems': { label: 'Embedded Systems Development', href: '/labs/embedded-systems-development' },
  'Electronics Engineering': { label: 'PCB Design & Electronics', href: '/labs/pcb-design-electronics-engineering' },
  'Cloud Technologies': { label: 'QurA-Connect Integration Architecture', href: '/qura/connect#api-architecture' },
  'Product Engineering': { label: 'Manufacturing Readiness & DFM', href: '/labs/manufacturing-readiness-consultation' },
};

export default function TechnologyPage() {
  const { technology } = getPagesContent();
  const { technologySection } = getHomeContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-technology"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Technology', path: '/technology' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/technology#webpage`,
              url: `${baseUrl}/technology`,
              name: technology.seo.title,
              description: technology.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': getOrganizationId() },
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: technologySection.capabilities.length,
                itemListElement: technologySection.capabilities.map((cap, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  item: {
                    '@type': 'DefinedTerm',
                    name: cap.title,
                    description: cap.summary,
                  },
                })),
              },
            },
          ],
        }}
      />
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/tech-edge-rack.webp"
        visualAlt="Brushed aluminum and white-anodized edge-AI gateway module mounted on a cobalt multilayer PCB"
        eyebrow={technology.eyebrow}
        heading={technology.heading}
        description={technology.description}
      />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StaggerGroup>
            {technologySection.capabilities.map((cap, idx) => {
              const linkTarget = CAPABILITY_ROUTES[cap.title];
              return (
                <LedgerItem key={cap.title} index={idx} className="grid items-baseline gap-4 py-6 sm:grid-cols-12">
                  <div className="flex items-baseline gap-3 sm:col-span-4">
                    <span className="font-mono text-xs tabular-nums text-electric">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h2 className="font-heading text-xl font-medium text-charcoal">{cap.title}</h2>
                  </div>
                  <p className="text-base text-muted-light sm:col-span-5">{cap.summary}</p>
                  <div className="sm:col-span-3 sm:text-right">
                    {linkTarget && (
                      <Link
                        href={linkTarget.href}
                        className="font-mono text-xs text-electric hover:text-charcoal"
                      >
                        {linkTarget.label} →
                      </Link>
                    )}
                  </div>
                </LedgerItem>
              );
            })}
          </StaggerGroup>
        </div>

        <div className="mx-auto mt-12 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <MaskedReveal>
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                How silicon, edge compute, and clinical cloud fit together
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.08} variant="intro">
              <p className="mt-3 text-base leading-relaxed text-muted-light">
                Thynx AI Private Limited engineers cohesive hardware-to-cloud stacks rather than
                isolated prototypes. Low-level electronics, board support packages, deterministic
                firmware, and local inference run reliably in field conditions inside{' '}
                <Link href="/qura/pod" className="text-electric underline underline-offset-4 hover:text-charcoal">
                  QurA-Pod
                </Link>
                ,{' '}
                <Link href="/qura/move" className="text-electric underline underline-offset-4 hover:text-charcoal">
                  QurA-I Move
                </Link>
                , and custom client hardware built through{' '}
                <Link href="/labs" className="text-electric underline underline-offset-4 hover:text-charcoal">
                  Thynx Labs
                </Link>
                , while clean REST APIs and real-time clinician dashboards synchronize workflows
                through{' '}
                <Link href="/qura/connect" className="text-electric underline underline-offset-4 hover:text-charcoal">
                  QurA-Connect
                </Link>
                . Across each discipline, teams validate power integrity, thermal limits, fault
                recovery, and production testability before pilot manufacturing handover.
              </p>
            </MaskedReveal>
          </div>
          <div className="flex flex-wrap items-center gap-4 lg:col-span-5 lg:justify-end">
            <Link
              href="/labs"
              className="inline-flex h-11 items-center rounded-lg bg-navy px-5 font-heading text-sm font-medium text-white hover:bg-electric"
            >
              Explore Thynx Labs disciplines
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center rounded-lg border border-charcoal/15 px-5 font-heading text-sm font-medium text-charcoal hover:border-electric"
            >
              Discuss architecture
            </Link>
          </div>

          <div className="pt-2 lg:col-span-12">
            <RevealRule className="mb-10" />
            <MaskedReveal>
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                Architecture matrix across QurA-I and Thynx Labs
              </h2>
            </MaskedReveal>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-charcoal/15 font-mono text-xs text-muted-light">
                    <th className="py-2.5 pr-4 font-normal">Stack Layer</th>
                    <th className="py-2.5 pr-4 font-normal">Primary Responsibilities</th>
                    <th className="py-2.5 font-normal">Platform Application</th>
                  </tr>
                </thead>
                <StaggerTableBody className="divide-y divide-charcoal/[0.08]">
                  <StaggerTableRow index={0}>
                    <td className="py-3 pr-4 font-medium text-charcoal">Electronics &amp; PCB</td>
                    <td className="py-3 pr-4 text-muted-light">
                      Mixed-signal schematic design, multi-layer stackups, surge/ESD protection, and DFM.
                    </td>
                    <td className="py-3 text-muted-light">
                      <Link href="/labs/pcb-design-electronics-engineering" className="text-electric hover:underline">
                        Thynx Labs PCB Engineering
                      </Link>
                    </td>
                  </StaggerTableRow>
                  <StaggerTableRow index={1}>
                    <td className="py-3 pr-4 font-medium text-charcoal">Embedded &amp; Firmware</td>
                    <td className="py-3 pr-4 text-muted-light">
                      SoC/MCU bring-up, RTOS, Embedded Linux, protocol stacks, and dual-bank OTA updates.
                    </td>
                    <td className="py-3 text-muted-light">
                      <Link href="/labs/firmware-development" className="text-electric hover:underline">
                        Thynx Labs Firmware &amp; Embedded
                      </Link>
                    </td>
                  </StaggerTableRow>
                  <StaggerTableRow index={2}>
                    <td className="py-3 pr-4 font-medium text-charcoal">Edge Compute &amp; AIoT</td>
                    <td className="py-3 pr-4 text-muted-light">
                      Local vital preprocessing, store-and-forward queuing, and low-latency quantized AI inference.
                    </td>
                    <td className="py-3 text-muted-light">
                      <Link href="/qura/pod" className="text-electric hover:underline">
                        QurA-Pod
                      </Link>
                      {' & '}
                      <Link href="/qura/move" className="text-electric hover:underline">
                        QurA-I Move
                      </Link>
                    </td>
                  </StaggerTableRow>
                  <StaggerTableRow index={3}>
                    <td className="py-3 pr-4 font-medium text-charcoal">Cloud &amp; SaaS API</td>
                    <td className="py-3 pr-4 text-muted-light">
                      Schema-validated API ingestion, teleconsultation rooms, and non-disruptive clinic overlays.
                    </td>
                    <td className="py-3 text-muted-light">
                      <Link href="/qura/connect" className="text-electric hover:underline">
                        QurA-Connect Ecosystem
                      </Link>
                    </td>
                  </StaggerTableRow>
                </StaggerTableBody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
