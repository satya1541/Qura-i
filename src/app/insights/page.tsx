import type { Metadata } from 'next';
import Link from 'next/link';
import { getInsightPosts, getPagesContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return buildPageMetadata({
    title: pages.insights.seo.title,
    description: pages.insights.seo.description,
    path: '/insights',
    ogImage: '/images/generated/insights-hero-studio.webp',
    siteName: 'ThynxAI',
  });
}

export default function InsightsPage() {
  const { insights } = getPagesContent();
  const posts = getInsightPosts();
  const publishedPosts = posts.filter((p) => !p.draft);
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-insights"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Insights', path: '/insights' },
            ]),
            {
              '@type': 'Blog',
              '@id': `${baseUrl}/insights#webpage`,
              url: `${baseUrl}/insights`,
              name: insights.seo.title,
              description: insights.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              publisher: { '@id': getOrganizationId() },
              ...(publishedPosts.length > 0
                ? {
                    blogPost: publishedPosts.map((p) => ({
                      '@type': 'BlogPosting',
                      headline: p.title,
                      url: `${baseUrl}/insights/${p.slug}`,
                      datePublished: p.date,
                    })),
                  }
                : {}),
            },
          ],
        }}
      />
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/insights-hero-studio.webp"
        visualAlt="Dark navy engineering studio table with white enclosure prototype, brushed caliper, and multilayer PCB sample"
        eyebrow={insights.eyebrow}
        heading={insights.heading}
        description={insights.description}
      />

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
