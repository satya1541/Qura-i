import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PlaceholderBadge } from './PlaceholderBadge';

interface MilestoneStubPageProps {
  eyebrow: string;
  title: string;
  description: string;
  milestone: 'Milestone 2' | 'Milestone 3';
}

export function MilestoneStubPage({
  eyebrow,
  title,
  description,
  milestone,
}: MilestoneStubPageProps) {
  return (
    <section className="bg-offwhite py-20 text-charcoal sm:py-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-surface-border-light bg-surface-light p-8 shadow-sm sm:p-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-electric">
              {eyebrow}
            </span>
            <PlaceholderBadge label={`Scheduled: ${milestone}`} />
          </div>

          <h1 className="mt-4 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-light">{description}</p>

          <div className="mt-8 border-t border-surface-border-light pt-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-electric hover:text-electric-hover"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Corporate Homepage</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
