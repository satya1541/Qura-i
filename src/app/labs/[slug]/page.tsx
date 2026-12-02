import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getServicesContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getServicesContent().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServicesContent().find((s) => s.slug === slug);
  if (!service) return { title: 'Thynx Labs Service' };
  return buildPageMetadata({
    title: service.seo.title,
    description: service.seo.description,
    path: `/labs/${service.slug}`,
    ogImage: '/images/generated/labs-edge-pcb.jpg',
  });
}

export default async function LabsServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServicesContent().find((s) => s.slug === slug);
  if (!service) notFound();

  return (
    <article className="bg-offwhite text-charcoal">
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/labs-edge-pcb.jpg"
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
        <div className="mx-auto grid max-w-5xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h2 className="font-heading text-xl font-medium text-charcoal">
                Technical capabilities
              </h2>
              <ul className="mt-4 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
                {service.capabilities.map((cap) => (
                  <li key={cap} className="py-3 text-sm text-charcoal">
                    {cap}
                  </li>
                ))}
              </ul>
            </div>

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
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-charcoal/10 bg-surface-light p-6">
              <h2 className="font-heading text-lg font-medium text-charcoal">
                Deliverables &amp; case studies
              </h2>
              <div className="mt-3 space-y-2">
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
          </div>
        </div>
      </section>
    </article>
  );
}
