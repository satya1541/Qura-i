import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getServicesContent } from '@/lib/content';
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

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getServicesContent().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServicesContent().find((s) => s.slug === slug);
  if (!service) notFound();
  return buildPageMetadata({
    title: service.seo.title,
    description: service.seo.description,
    path: `/labs/${service.slug}`,
    ogImage: '/images/generated/labs-edge-pcb.webp',
    siteName: 'Thynx Labs',
  });
}

export default async function LabsServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const allServices = getServicesContent();
  const currentIndex = allServices.findIndex((s) => s.slug === slug);
  if (currentIndex === -1) notFound();

  const service = allServices[currentIndex];
  const baseUrl = getSiteBaseUrl();
  const siblingServices = [
    allServices[(currentIndex + 1) % allServices.length],
    allServices[(currentIndex + 2) % allServices.length],
    allServices[(currentIndex + 3) % allServices.length],
  ];

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-labs-service"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Thynx Labs', path: '/labs' },
              { name: service.title, path: `/labs/${service.slug}` },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/labs/${service.slug}#webpage`,
              url: `${baseUrl}/labs/${service.slug}`,
              name: service.seo.title,
              description: service.seo.description,
              isPartOf: { '@id': getWebsiteId() },
            },
            {
              '@type': 'Service',
              '@id': `${baseUrl}/labs/${service.slug}#service`,
              name: service.title,
              serviceType: service.title,
              description: service.overview ?? service.description,
              url: `${baseUrl}/labs/${service.slug}`,
              image: `${baseUrl}/images/generated/labs-edge-pcb.webp`,
              provider: { '@id': getOrganizationId() },
              brand: { '@type': 'Brand', name: 'Thynx Labs' },
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: `${service.title} capabilities`,
                itemListElement: service.capabilities.map((cap) => ({
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: cap,
                  },
                })),
              },
            },
          ],
        }}
      />

      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/labs-edge-pcb.webp"
        visualAlt="Matte white and cyan ThynxAI edge compute enclosure over multilayer PCB traces"
        topSlot={
          <Link
            href="/labs"
            className="inline-flex items-center gap-2 font-mono text-xs text-muted-dark transition-colors duration-150 hover:text-white"
          >
            <ArrowLeft strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span>Back to Thynx Labs</span>
          </Link>
        }
        eyebrow="Thynx Labs · Engineering Division of Thynx AI Private Limited"
        heading={service.title}
        description={service.description}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-10 lg:col-span-7">
            {service.overview && (
              <div>
                <h2 className="font-heading text-2xl font-medium text-charcoal">
                  Engineering overview &amp; scope
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted-light">
                  {service.overview}
                </p>
              </div>
            )}

            <div>
              <h2 className="font-heading text-xl font-medium text-charcoal">
                Core technical capabilities
              </h2>
              <ul className="mt-4 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
                {service.capabilities.map((cap) => (
                  <li key={cap} className="py-3 text-sm text-charcoal">
                    {cap}
                  </li>
                ))}
              </ul>
            </div>

            {service.engineeringFocus && service.engineeringFocus.length > 0 && (
              <div>
                <h2 className="font-heading text-xl font-medium text-charcoal">
                  Detailed engineering methodology
                </h2>
                <ul className="mt-4 space-y-3">
                  {service.engineeringFocus.map((item) => (
                    <li
                      key={item}
                      className="rounded-xl border border-charcoal/[0.08] bg-surface-light px-4 py-3 text-sm leading-relaxed text-muted-light"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h2 className="font-heading text-xl font-medium text-charcoal">
                Typical project stages
              </h2>
              <ol className="mt-4 flex flex-wrap gap-2">
                {service.stages.map((st, idx) => (
                  <li
                    key={st}
                    className="rounded-lg border border-charcoal/10 bg-surface-light px-3 py-2 font-mono text-xs text-charcoal"
                  >
                    0{idx + 1} · {st}
                  </li>
                ))}
              </ol>
            </div>

            {service.faqs && service.faqs.length > 0 && (
              <div>
                <h2 className="font-heading text-xl font-medium text-charcoal">
                  Frequently asked engineering questions
                </h2>
                <div className="mt-4 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
                  {service.faqs.map((faq) => (
                    <div key={faq.question} className="py-4">
                      <h3 className="font-heading text-base font-medium text-charcoal">
                        {faq.question}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-light">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-charcoal/10 bg-surface-light p-6">
              <h2 className="font-heading text-lg font-medium text-charcoal">
                Deliverables &amp; case studies
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-light">
                Concrete engineering handover artifacts and redacted client reference packages are
                scoped to each engagement following mutual NDA review.
              </p>
              <div className="mt-4 space-y-2">
                {service.deliverables.map((d) => (
                  <PlaceholderBadge key={d} label={`Deliverables: ${d}`} />
                ))}
                {service.relatedCaseStudies.length === 0 && (
                  <PlaceholderBadge label="[OWNER TO SUPPLY: Related case studies]" />
                )}
              </div>

              <div className="mt-6 border-t border-charcoal/[0.08] pt-5">
                <Link
                  href={`/contact?product=labs&service=${service.slug}`}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy px-4 font-heading text-sm font-medium text-white hover:bg-electric"
                >
                  <span>{service.cta.label}</span>
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-charcoal/10 bg-surface-light p-6">
              <h2 className="font-heading text-base font-medium text-charcoal">
                Complementary Thynx Labs disciplines
              </h2>
              <ul className="mt-3 divide-y divide-charcoal/[0.08]">
                {siblingServices.map((sib) => (
                  <li key={sib.slug} className="py-2.5">
                    <Link
                      href={`/labs/${sib.slug}`}
                      className="block font-heading text-sm font-medium text-charcoal hover:text-electric"
                    >
                      {sib.title} →
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 border-t border-charcoal/[0.08] pt-4 text-xs">
                <Link href="/technology" className="font-mono text-electric hover:text-charcoal">
                  Review silicon-to-cloud technology stack →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
