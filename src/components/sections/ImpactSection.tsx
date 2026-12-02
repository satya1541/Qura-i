import type { HomeContent } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

interface ImpactSectionProps {
  section: HomeContent['impactSection'];
}

/**
 * Homepage Section 6: Verified Impact, Pilot Deployments & Case Studies.
 * Surfaces explicit [OWNER TO SUPPLY] placeholders rather than fabricating field numbers.
 */
export function ImpactSection({ section }: ImpactSectionProps) {
  return (
    <section className="border-b border-surface-border-light bg-surface-light py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-pod-accent-text">
            {section.eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            {section.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
            {section.description}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {section.cards.map((card) => (
            <article
              key={card.category}
              className="flex flex-col justify-between rounded-xl border border-surface-border-light bg-offwhite p-6"
            >
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-light">
                  {card.category}
                </span>
                <h3 className="mt-2 font-heading text-lg font-bold text-charcoal">
                  {card.title}
                </h3>
                <div className="mt-4">
                  <PlaceholderBadge label={card.metric} />
                </div>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-muted-light">
                {card.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
