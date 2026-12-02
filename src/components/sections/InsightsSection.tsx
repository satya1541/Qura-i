import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent, InsightPost } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

interface InsightsSectionProps {
  section: HomeContent['insightsSection'];
  posts: InsightPost[];
}

/**
 * Homepage Section 7: Insights rendered dynamically from /content/insights/*.mdx.
 */
export function InsightsSection({ section, posts }: InsightsSectionProps) {
  return (
    <section className="bg-offwhite py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric">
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
            className="inline-flex shrink-0 items-center gap-2 font-heading text-sm font-semibold text-electric hover:text-electric-hover"
          >
            <span>{section.cta.label}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col justify-between rounded-2xl border border-surface-border-light bg-surface-light p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-electric-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-electric">
                    {post.category}
                  </span>
                  <time
                    dateTime={post.date}
                    className="font-mono text-xs text-muted-light"
                  >
                    {post.date}
                  </time>
                </div>

                <h3 className="mt-4 font-heading text-xl font-bold text-charcoal">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-light">
                  {post.summary}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-surface-border-light pt-4">
                <span className="text-xs text-muted-light">{post.author}</span>
                {post.draft && <PlaceholderBadge label="[OWNER TO SUPPLY]" />}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
