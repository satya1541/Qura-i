import type { Metadata } from 'next';
import { getHomeContent, getPagesContent } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return { title: pages.technology.seo.title, description: pages.technology.seo.description };
}

export default function TechnologyPage() {
  const { technology } = getPagesContent();
  const { technologySection } = getHomeContent();

  return (
    <article className="bg-offwhite text-charcoal">
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-pod-accent">{technology.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-medium text-white sm:text-5xl">
            {technology.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-dark sm:text-lg">
            {technology.description}
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08] px-4 sm:px-6 lg:px-8">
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
        </div>
      </section>
    </article>
  );
}
