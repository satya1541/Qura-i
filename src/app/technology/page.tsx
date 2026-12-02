import type { Metadata } from 'next';
import { getHomeContent, getPagesContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { RevealBlock } from '@/components/ui/MotionPrimitives';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return buildPageMetadata({
    title: pages.technology.seo.title,
    description: pages.technology.seo.description,
    path: '/technology',
    ogImage: '/images/generated/tech-edge-rack.jpg',
  });
}

export default function TechnologyPage() {
  const { technology } = getPagesContent();
  const { technologySection } = getHomeContent();

  return (
    <article className="bg-offwhite text-charcoal">
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/tech-edge-rack.jpg"
        visualAlt="Brushed aluminum and white-anodized edge-AI gateway module mounted on a cobalt multilayer PCB"
        eyebrow={technology.eyebrow}
        heading={technology.heading}
        description={technology.description}
      />

      <section className="py-16 sm:py-24">
        <RevealBlock className="mx-auto max-w-7xl divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08] px-4 sm:px-6 lg:px-8">
          {technologySection.capabilities.map((cap, idx) => (
            <div key={cap.title} className="grid gap-4 py-6 sm:grid-cols-12">
              <div className="flex items-baseline gap-3 sm:col-span-5">
                <span className="font-mono text-xs tabular-nums text-electric">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h2 className="font-heading text-xl font-medium text-charcoal">{cap.title}</h2>
              </div>
              <p className="text-base text-muted-light sm:col-span-7">{cap.summary}</p>
            </div>
          ))}
        </RevealBlock>
      </section>
    </article>
  );
}
