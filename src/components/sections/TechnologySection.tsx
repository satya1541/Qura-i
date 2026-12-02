import type { HomeContent } from '@/lib/content';

interface TechnologySectionProps {
  section: HomeContent['technologySection'];
}

/**
 * Homepage Section 5: 8 core engineering capabilities from PRD §6.2 Section 5.
 */
export function TechnologySection({ section }: TechnologySectionProps) {
  return (
    <section className="border-b border-surface-border-light bg-offwhite py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric">
            {section.eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            {section.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
            {section.description}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {section.capabilities.map((cap, idx) => (
            <article
              key={cap.title}
              className="rounded-xl border border-surface-border-light bg-surface-light p-5 transition-colors duration-200 hover:border-electric/50"
            >
              <span className="font-mono text-xs font-semibold text-electric">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 font-heading text-base font-bold text-charcoal">
                {cap.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-light">
                {cap.summary}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
