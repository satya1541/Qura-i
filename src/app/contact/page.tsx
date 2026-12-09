import type { Metadata } from 'next';
import Link from 'next/link';
import {
  getFormsContent,
  getPagesContent,
  getServicesContent,
  getSiteContent,
} from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { ContactEnquiryHub } from '@/components/forms/ContactEnquiryHub';
import { MaskedReveal, RevealRule } from '@/components/motion/scroll-reveal';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return buildPageMetadata({
    title: pages.contact.seo.title,
    description: pages.contact.seo.description,
    path: '/contact',
    ogImage: '/images/generated/about-engineering-lab.webp',
    siteName: 'ThynxAI',
  });
}

type EnquiryTrack = 'labs' | 'qura-pod' | 'qura-move' | 'qura-connect' | 'qura';

function resolveTrack(product?: string): EnquiryTrack {
  if (product === 'move' || product === 'qura-move') {
    return 'qura-move';
  }
  if (product === 'qura-pod' || product === 'qura-connect' || product === 'qura') {
    return product;
  }
  return 'labs';
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: Promise<{ product?: string; service?: string }>;
}) {
  const resolved = searchParams ? await searchParams : {};
  const initialTrack = resolveTrack(resolved.product);

  const { contact } = getPagesContent();
  const { company } = getSiteContent();
  const forms = getFormsContent();
  const services = getServicesContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-contact"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Contact', path: '/contact' },
            ]),
            {
              '@type': 'ContactPage',
              '@id': `${baseUrl}/contact#webpage`,
              url: `${baseUrl}/contact`,
              name: contact.seo.title,
              description: contact.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              mainEntity: { '@id': getOrganizationId() },
            },
          ],
        }}
      />
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/about-engineering-lab.webp"
        visualAlt="ThynxAI hardware and embedded systems prototyping laboratory bench at blue-hour lighting"
        eyebrow={contact.eyebrow}
        heading={contact.heading}
        description={contact.description}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-4">
            <MaskedReveal>
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                {company.legalName}
              </h2>
            </MaskedReveal>
            <p className="text-sm text-muted-light">
              Select the enquiry track matching your requirement. All submissions store your
              reference ID and route internally by division.
            </p>
            <RevealRule />
            <dl className="space-y-3 text-xs">
              <div>
                <dt className="font-heading font-medium text-charcoal">Official email</dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${company.email}`}
                    className="font-mono text-electric underline underline-offset-4 hover:text-charcoal"
                  >
                    {company.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-heading font-medium text-charcoal">Phone</dt>
                <dd className="mt-0.5">
                  <a
                    href={`tel:${company.phone.replace(/\s+/g, '')}`}
                    className="font-mono text-electric underline underline-offset-4 hover:text-charcoal"
                  >
                    {company.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-heading font-medium text-charcoal">Offices</dt>
                <dd className="mt-1 space-y-1.5 leading-relaxed text-muted-light">
                  <p>{company.address}</p>
                  {company.corporateAddress && <p>{company.corporateAddress}</p>}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-4 border-t border-charcoal/[0.08] pt-4 text-xs">
              <Link href="/qura" className="font-heading font-medium text-electric hover:text-charcoal">
                QurA-I Platform →
              </Link>
              <Link href="/qura/pod" className="font-heading font-medium text-electric hover:text-charcoal">
                QurA-Pod →
              </Link>
              <Link href="/qura/move" className="font-heading font-medium text-electric hover:text-charcoal">
                QurA-I Move →
              </Link>
              <Link href="/labs" className="font-heading font-medium text-electric hover:text-charcoal">
                Thynx Labs →
              </Link>
              <Link href="/privacy" className="font-heading font-medium text-electric hover:text-charcoal">
                Privacy Policy →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ContactEnquiryHub
              initialTrack={initialTrack}
              initialServiceSlug={resolved.service}
              forms={forms}
              services={services}
            />
          </div>
        </div>
      </section>
    </article>
  );
}
