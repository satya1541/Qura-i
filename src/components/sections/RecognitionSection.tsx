import Link from 'next/link';
import type { HomeContent, RecognitionContent } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';
import { LedgerItem, MaskedReveal, StaggerGroup } from '@/components/motion/scroll-reveal';

interface RecognitionSectionProps {
  section: HomeContent['recognitionSection'];
  verifiedItems: RecognitionContent[];
  allItems: RecognitionContent[];
}

/**
 * Homepage Section 2: Institutional recognition rendered as a clean architectural ledger.
 * Avoids uniform 4-card template boxes; displays verified credentials or [OWNER TO SUPPLY].
 */
export function RecognitionSection({
  section,
  verifiedItems,
  allItems,
}: RecognitionSectionProps) {
  const displayList =
    verifiedItems.length > 0
      ? verifiedItems
      : allItems.filter((item) => item.verificationStatus === 'Pending');

  return (
    <section
      id="recognition"
      className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <MaskedReveal>
            <p className="text-xs font-medium text-pod-accent-text">{section.eyebrow}</p>
          </MaskedReveal>
          <MaskedReveal delay={0.07}>
            <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
              {section.heading}
            </h2>
          </MaskedReveal>
          <MaskedReveal delay={0.14} variant="intro">
            <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
              {section.description}
            </p>
          </MaskedReveal>
          <div className="mt-5">
            <Link
              href={section.cta.href}
              className="inline-flex items-center text-sm font-medium text-electric transition-colors duration-150 hover:text-charcoal"
            >
              {section.cta.label} →
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          {verifiedItems.length === 0 && (
            <div className="mb-4">
              <PlaceholderBadge label={section.placeholderNotice} />
            </div>
          )}

          <StaggerGroup>
            {displayList.map((item, idx) => (
              <LedgerItem
                key={item.name}
                index={idx}
                className="flex flex-col gap-1.5 py-3.5 text-sm sm:grid sm:grid-cols-12 sm:items-center sm:gap-4"
              >
                <div className="font-heading font-medium text-charcoal sm:col-span-5">
                  {item.name}
                </div>
                <div
                  className={`text-xs text-muted-light ${
                    item.verificationStatus === 'Verified'
                      ? 'sm:col-span-4'
                      : 'sm:col-span-3'
                  }`}
                >
                  {item.issuer}
                </div>
                {item.verificationStatus === 'Verified' ? (
                  <div className="font-mono text-[11px] text-pod-accent-text sm:col-span-3 sm:text-right">
                    {item.expiryDate ? item.certificateNumber : 'Verified'}
                  </div>
                ) : (
                  <div className="sm:col-span-4 sm:text-right">
                    <PlaceholderBadge label={item.certificateNumber} />
                  </div>
                )}
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
