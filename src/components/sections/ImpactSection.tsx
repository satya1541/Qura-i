import type { HomeContent } from '@/lib/content';
import { LedgerItem, MaskedReveal, StaggerGroup } from '@/components/motion/scroll-reveal';

interface ImpactSectionProps {
  section: HomeContent['impactSection'];
}

/**
 * Homepage Section 6: Confirmed traction, roadmap, and pricing ledger.
 */
export function ImpactSection({ section }: ImpactSectionProps) {
  return (
    <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <MaskedReveal>
              <p className="text-xs font-medium text-pod-accent-text">{section.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-2xl font-medium leading-tight text-charcoal sm:text-3xl">
                {section.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
                {section.description}
              </p>
            </MaskedReveal>
          </div>

          <StaggerGroup className="lg:col-span-8">
            {section.cards.map((card, idx) => (
              <LedgerItem
                key={card.category}
                index={idx}
                className="grid items-center gap-3 py-5 sm:grid-cols-12 sm:gap-6"
              >
                <div className="sm:col-span-4">
                  <span className="block text-xs text-muted-light">{card.category}</span>
                  <h3 className="mt-0.5 font-heading text-base font-medium text-charcoal">
                    {card.title}
                  </h3>
                </div>
                <div className="sm:col-span-3">
                  <span className="inline-flex items-center rounded-md border border-pod-accent/30 bg-pod-accent-soft px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-pod-accent-text">
                    {card.metric}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-light sm:col-span-5">
                  {card.detail}
                </p>
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
