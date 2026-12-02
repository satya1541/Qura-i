import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@/lib/content';

interface ClosingCtaSectionProps {
  section: HomeContent['closingSection'];
}

/**
 * Homepage Section 8: Final conversion band ("Have an Idea? Let's Engineer It.").
 */
export function ClosingCtaSection({ section }: ClosingCtaSectionProps) {
  return (
    <section className="bg-navy py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-graphite-border bg-navy-elevated p-8 sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-pod-accent">
              {section.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
              {section.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-dark">
              {section.description}
            </p>
          </div>
          <Link
            href={section.cta.href}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-electric px-6 py-3.5 font-heading text-sm font-semibold text-white transition-colors duration-200 hover:bg-electric-hover"
          >
            <span>{section.cta.label}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
