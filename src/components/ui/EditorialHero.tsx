import Image from 'next/image';

interface EditorialHeroProps {
  variant?: 'dark' | 'light';
  visualSrc: string;
  visualAlt: string;
  topSlot?: React.ReactNode;
  eyebrow: string;
  heading: string;
  description: string;
  actions?: React.ReactNode;
}

/**
 * Shared asymmetric full-bleed studio hero across editorial & product pages.
 * Calm negative space on left holds typography cleanly at high contrast;
 * right-weighted product photography blends smoothly into page background with zero hard edges.
 */
export function EditorialHero({
  variant = 'dark',
  visualSrc,
  visualAlt,
  topSlot,
  eyebrow,
  heading,
  description,
  actions,
}: EditorialHeroProps) {
  const isDark = variant === 'dark';

  return (
    <section
      className={`relative overflow-hidden border-b ${
        isDark
          ? 'border-white/[0.08] bg-navy text-white'
          : 'border-charcoal/[0.08] bg-offwhite text-charcoal'
      }`}
    >
      <div className="relative min-h-[440px] lg:min-h-[540px]">
        {/* Full-bleed studio photography positioned clear of left header logo on lg+, edge-feathered into section ground */}
        <div className="relative h-64 w-full sm:h-80 lg:absolute lg:inset-y-0 lg:left-[18%] lg:right-0 lg:h-full lg:w-auto">
          <Image
            src={visualSrc}
            alt={visualAlt}
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1023px) 100vw, 82vw"
            className="object-cover object-right"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 hidden bg-gradient-to-r lg:block lg:w-3/5 ${
              isDark
                ? 'from-navy via-navy/85 to-transparent'
                : 'from-offwhite via-offwhite/90 to-transparent'
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t ${
              isDark ? 'from-navy to-transparent' : 'from-offwhite to-transparent'
            }`}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:pb-20 lg:pt-28">
          {topSlot && (
            <div
              className={`mb-8 border-b pb-5 ${
                isDark ? 'border-white/[0.08]' : 'border-charcoal/[0.08]'
              }`}
            >
              {topSlot}
            </div>
          )}

          <div className="max-w-xl">
            <p
              className={`thynx-curtain-rise font-heading text-xs font-medium uppercase tracking-[0.14em] ${
                isDark ? 'text-pod-accent' : 'text-connect-accent'
              }`}
            >
              {eyebrow}
            </p>
            <h1
              className={`thynx-curtain-rise thynx-curtain-d1 mt-3 font-heading text-3xl font-medium leading-[1.08] sm:text-5xl ${
                isDark ? 'text-white' : 'text-charcoal'
              }`}
            >
              {heading}
            </h1>
            <p
              className={`thynx-curtain-rise thynx-curtain-d2 mt-4 text-base leading-relaxed sm:text-lg ${
                isDark ? 'text-muted-dark' : 'text-muted-light'
              }`}
            >
              {description}
            </p>
            {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
