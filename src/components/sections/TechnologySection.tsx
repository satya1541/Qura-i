import type { HomeContent } from '@/lib/content';
import { RevealBlock } from '@/components/ui/MotionPrimitives';

interface TechnologySectionProps {
  section: HomeContent['technologySection'];
}

/**
 * Homepage Section 5: 8 core engineering capabilities as a clean architectural index.
 */
export function TechnologySection({ section }: TechnologySectionProps) {
  return (
    <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-24">
      <RevealBlock className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <p className="text-xs font-medium text-electric">{section.eyebrow}</p>
          <h2 className="mt-2 font-heading text-2xl font-medium leading-tight text-charcoal sm:text-3xl">
            {section.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
            {section.description}
          </p>
        </div>

        <div className="divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08] lg:col-span-8">
          {section.capabilities.map((cap, idx) => (
            <article
              key={cap.title}
              className="grid items-baseline gap-2 py-4 sm:grid-cols-12 sm:gap-6"
            >
              <div className="flex items-baseline gap-3 sm:col-span-5">
                <span className="font-mono text-xs tabular-nums text-muted-light">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-heading text-base font-medium text-charcoal">
                  {cap.title}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-muted-light sm:col-span-7">
                {cap.summary}
              </p>
            </article>
          ))}
        </div>
      </RevealBlock>
    </section>
  );
}
