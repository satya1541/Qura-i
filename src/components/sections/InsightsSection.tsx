import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent, InsightPost } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

interface InsightsSectionProps {
  section: HomeContent['insightsSection'];
  posts: InsightPost[];
}

/**
 * Homepage Section 7: Editorial journal rows read from /content/insights/*.mdx.
 */
export function InsightsSection({ section, posts }: InsightsSectionProps) {
  return (
    <section className="bg-offwhite py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-electric">{section.eyebrow}</p>
            <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
              {section.heading}
            </h2>
            <p className="mt-2 text-sm text-muted-light sm:text-base">
              {section.description}
            </p>
          </div>
          <Link
            href={section.cta.href}
            className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-electric transition-colors duration-150 hover:text-charcoal"
          >
            <span>{section.cta.label}</span>
            <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="grid items-baseline gap-3 py-6 sm:grid-cols-12 sm:gap-6"
            >
              <div className="flex items-center gap-3 sm:col-span-3">
                <time dateTime={post.date} className="font-mono text-xs tabular-nums text-muted-light">
                  {post.date}
                </time>
                <span className="text-xs font-medium text-electric">{post.category}</span>
              </div>
              <div className="sm:col-span-6">
                <h3 className="font-heading text-lg font-medium text-charcoal">
                  <Link
                    href={`/insights/${post.slug}`}
                    className="transition-colors duration-150 hover:text-electric"
                  >
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-light">
                  {post.summary}
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 sm:col-span-3 sm:items-end">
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
