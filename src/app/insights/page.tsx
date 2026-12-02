import type { Metadata } from 'next';
import Link from 'next/link';
import { getInsightPosts, getPagesContent } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return { title: pages.insights.seo.title, description: pages.insights.seo.description };
}

export default function InsightsPage() {
  const { insights } = getPagesContent();
  const posts = getInsightPosts();

  return (
    <article className="bg-offwhite text-charcoal">
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-pod-accent">{insights.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-medium text-white sm:text-5xl">
            {insights.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-dark sm:text-lg">
            {insights.description}
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08] px-4 sm:px-6 lg:px-8">
          {posts.map((post) => (
            <article key={post.slug} className="grid items-baseline gap-4 py-7 sm:grid-cols-12">
              <div className="flex items-center gap-3 sm:col-span-3">
                <time dateTime={post.date} className="font-mono text-xs tabular-nums text-muted-light">
                  {post.date}
                </time>
                <span className="text-xs font-medium text-electric">{post.category}</span>
              </div>
              <div className="sm:col-span-6">
                <h2 className="font-heading text-xl font-medium text-charcoal">
                  <Link href={`/insights/${post.slug}`} className="hover:text-electric">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-muted-light">{post.summary}</p>
              </div>
              <div className="flex flex-col items-start gap-2 sm:col-span-3 sm:items-end">
                <span className="text-xs text-muted-light">{post.author}</span>
                {post.draft && <PlaceholderBadge label="[OWNER TO SUPPLY]" />}
              </div>
            </article>
          ))}
        </div>
      </section>
    </article>
  );
}
