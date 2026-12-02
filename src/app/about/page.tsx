import type { Metadata } from 'next';
import Link from 'next/link';
import { getPagesContent } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return { title: pages.about.seo.title, description: pages.about.seo.description };
}

export default function AboutPage() {
  const { about } = getPagesContent();

  return (
    <article className="bg-offwhite text-charcoal">
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-pod-accent">{about.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-medium text-white sm:text-5xl">
            {about.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-dark sm:text-lg">
            {about.description}
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <Link href="/contact" className="font-heading text-sm font-medium text-electric">
              Contact Thynx AI Private Limited →
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
