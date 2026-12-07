import type { Metadata } from 'next';
import { getPagesContent } from '@/lib/content';
import { fetchTechHealthNews } from '@/lib/news';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { BlogFeedClient } from '@/components/blog/BlogFeedClient';

export const revalidate = 604800; // Refresh blog feed every 7 days

export async function generateMetadata(): Promise<Metadata> {
  const { blog } = getPagesContent();
  return buildPageMetadata({
    title: blog.seo.title,
    description: blog.seo.description,
    path: '/blog',
    ogImage: '/images/generated/insights-hero-studio.webp',
    siteName: 'ThynxAI',
  });
}

export default async function BlogPage() {
  const { blog } = getPagesContent();
  const baseUrl = getSiteBaseUrl();
  const initialFeed = await fetchTechHealthNews({ topic: 'all', page: 1 });

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-blog"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Blog', path: '/blog' },
            ]),
            {
              '@type': 'CollectionPage',
              '@id': `${baseUrl}/blog#webpage`,
              url: `${baseUrl}/blog`,
              name: blog.seo.title,
              description: blog.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              publisher: { '@id': getOrganizationId() },
            },
          ],
        }}
      />

      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/insights-hero-studio.webp"
        visualAlt="Dark navy engineering studio desk with edge electronics enclosure and precision hardware tools"
        eyebrow={blog.eyebrow}
        heading={blog.heading}
        description={blog.description}
      />

      <BlogFeedClient initialFeed={initialFeed} />
    </article>
  );
}
