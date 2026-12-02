import type { Metadata } from 'next';
import {
  getFormsContent,
  getPagesContent,
  getServicesContent,
  getSiteContent,
} from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';
import { ContactEnquiryHub } from '@/components/forms/ContactEnquiryHub';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return buildPageMetadata({
    title: pages.contact.seo.title,
    description: pages.contact.seo.description,
    path: '/contact',
  });
}

type EnquiryTrack = 'labs' | 'qura-pod' | 'qura-connect' | 'qura';

function resolveTrack(product?: string): EnquiryTrack {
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

  return (
    <article className="bg-offwhite text-charcoal">
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/about-engineering-lab.jpg"
        visualAlt="ThynxAI hardware and embedded systems prototyping laboratory bench at blue-hour lighting"
        eyebrow={contact.eyebrow}
        heading={contact.heading}
        description={contact.description}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-4">
            <h2 className="font-heading text-2xl font-medium text-charcoal">
              {company.legalName}
            </h2>
            <p className="text-sm text-muted-light">
              Select the enquiry track matching your requirement. All submissions store your
              reference ID and route internally by division.
            </p>
            <div className="space-y-2 pt-2">
              <div>
                <PlaceholderBadge label={company.email} />
              </div>
              <div>
                <PlaceholderBadge label={company.phone} />
              </div>
              <div>
                <PlaceholderBadge label={company.address} />
              </div>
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
