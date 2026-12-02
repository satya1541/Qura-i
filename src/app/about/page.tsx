import type { Metadata } from 'next';
import Link from 'next/link';
import { getPagesContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';
import { RevealBlock } from '@/components/ui/MotionPrimitives';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return buildPageMetadata({
    title: pages.about.seo.title,
    description: pages.about.seo.description,
    path: '/about',
    ogImage: '/images/generated/about-engineering-lab.jpg',
  });
}

export default function AboutPage() {
  const { about } = getPagesContent();

  return (
    <article className="bg-offwhite text-charcoal">
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/about-engineering-lab.jpg"
        visualAlt="ThynxAI hardware and embedded systems prototyping laboratory bench at blue-hour lighting"
        eyebrow={about.eyebrow}
        heading={about.heading}
        description={about.description}
      />

      <section className="py-16 sm:py-24">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-b border-charcoal/[0.08] pb-12 md:grid-cols-2">
            {about.pillars.map((p) => (
              <div key={p.title}>
                <h2 className="font-heading text-2xl font-medium text-charcoal">{p.title}</h2>
                <p className="mt-3 text-base leading-relaxed text-muted-light">{p.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <PlaceholderBadge label={about.leadershipNote} />
            <Link href="/contact" className="font-heading text-sm font-medium text-electric transition-colors duration-150 hover:text-charcoal">
              Contact Thynx AI Private Limited →
            </Link>
          </div>
        </RevealBlock>
      </section>
    </article>
  );
}
