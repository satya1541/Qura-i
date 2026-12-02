import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import type { HomeContent, RecognitionContent } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

interface RecognitionSectionProps {
  section: HomeContent['recognitionSection'];
  verifiedItems: RecognitionContent[];
  allItems: RecognitionContent[];
}

/**
 * Homepage Section 2: Institutional Recognition.
 * Strictly renders verified + publicly authorized records; pending records surface [OWNER TO SUPPLY].
 */
export function RecognitionSection({
  section,
  verifiedItems,
  allItems,
}: RecognitionSectionProps) {
  const displayList = verifiedItems.length > 0 ? verifiedItems : allItems;

  return (
    <section className="border-b border-surface-border-light bg-offwhite py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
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
          <Link
            href={section.cta.href}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-surface-border-light bg-surface-light px-4 py-2.5 font-heading text-sm font-semibold text-charcoal transition-colors duration-200 hover:border-electric hover:text-electric"
          >
            <ShieldCheck className="h-4 w-4 text-electric" />
            <span>{section.cta.label}</span>
          </Link>
        </div>

        {verifiedItems.length === 0 && (
          <div className="mt-6 rounded-xl border border-surface-border-light bg-surface-light p-4">
            <PlaceholderBadge label={section.placeholderNotice} />
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {displayList.map((item) => (
            <article
              key={item.name}
              className="rounded-xl border border-surface-border-light bg-surface-light p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-heading text-base font-bold text-charcoal">
                  {item.name}
                </h3>
                <span className="rounded bg-offwhite px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-light">
                  {item.verificationStatus}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-light">{item.issuer}</p>
              <div className="mt-4 border-t border-surface-border-light pt-3">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-light">
                  Certificate / Ref ID
                </span>
                <div className="mt-1">
                  <PlaceholderBadge label={item.certificateNumber} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
