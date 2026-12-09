import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@/lib/content';
import { MaskedReveal } from '@/components/motion/scroll-reveal';

interface ClosingCtaSectionProps {
  section: HomeContent['closingSection'];
}

/**
 * Homepage Section 8: Final conversion band ("Have an Idea? Let's Engineer It").
 */
export function ClosingCtaSection({ section }: ClosingCtaSectionProps) {
  return (
    <section className="bg-navy py-20 text-white sm:py-24">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
        <div className="max-w-2xl">
          <MaskedReveal>
            <p className="text-xs font-medium text-pod-accent">{section.eyebrow}</p>
          </MaskedReveal>
          <MaskedReveal delay={0.07}>
            <h2 className="mt-3 font-heading text-3xl font-medium leading-tight text-white sm:text-5xl">
              {section.heading}
            </h2>
          </MaskedReveal>
          <MaskedReveal delay={0.14} variant="intro">
            <p className="mt-4 text-base leading-relaxed text-muted-dark">
              {section.description}
            </p>
          </MaskedReveal>
        </div>
        <Link
          href={section.cta.href}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-lg bg-offwhite px-6 font-heading text-sm font-medium text-navy transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98]"
        >
          <span>{section.cta.label}</span>
          <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
