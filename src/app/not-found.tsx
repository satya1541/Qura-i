import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Page Not Found | ThynxAI',
  description: 'The requested page could not be found on ThynxAI — QurA-I and Thynx Labs.',
  robots: {
    index: false,
    follow: true,
  },
};

/**
 * Branded 404 recovery page preventing dead-end crawl traps and guiding visitors to active sections.
 */
export default function NotFoundPage() {
  return (
    <section className="flex min-h-[75vh] items-center bg-offwhite pb-20 pt-28 text-charcoal">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <p className="font-heading text-xs font-medium tracking-wide text-electric">404 · Route not found</p>
        <h1 className="mt-3 font-heading text-3xl font-medium text-charcoal sm:text-5xl">
          This page has moved or is no longer available
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-light">
          Continue exploring the QurA-I healthcare intelligence platform, Thynx Labs hardware
          engineering disciplines, or open an enquiry with our team.
        </p>

        <nav aria-label="404 recovery links" className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-navy px-5 font-heading text-sm font-medium text-white transition-colors duration-150 hover:bg-navy-elevated"
          >
            <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/qura"
            className="inline-flex h-11 items-center rounded-lg border border-charcoal/15 bg-surface-light px-4 font-heading text-sm font-medium text-charcoal transition-colors duration-150 hover:border-electric hover:text-electric"
          >
            QurA-I Platform
          </Link>
          <Link
            href="/labs"
            className="inline-flex h-11 items-center rounded-lg border border-charcoal/15 bg-surface-light px-4 font-heading text-sm font-medium text-charcoal transition-colors duration-150 hover:border-electric hover:text-electric"
          >
            Thynx Labs
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-11 items-center rounded-lg border border-charcoal/15 bg-surface-light px-4 font-heading text-sm font-medium text-charcoal transition-colors duration-150 hover:border-electric hover:text-electric"
          >
            Contact
          </Link>
        </nav>
      </div>
    </section>
  );
}
