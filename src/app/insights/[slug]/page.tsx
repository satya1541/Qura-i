import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getInsightPosts } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getInsightPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getInsightPosts().find((p) => p.slug === slug);
  if (!post) notFound();
  return buildPageMetadata({
    title: post.seoTitle,
    description: post.seoDescription,
    path: `/insights/${post.slug}`,
    siteName: 'ThynxAI',
    ogType: 'article',
    publishedTime: post.date,
    authors: [post.author],
    noIndex: post.draft,
  });
}

function renderMarkdownBlocks(body: string) {
  const blocks = body
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, index) => {
    if (block.startsWith('### ')) {
      return (
        <h3 key={index} className="pt-2 font-heading text-xl font-medium text-charcoal">
          {block.slice(4).trim()}
        </h3>
      );
    }
    if (block.startsWith('## ')) {
      return (
        <h2 key={index} className="pt-4 font-heading text-2xl font-medium text-charcoal">
          {block.slice(3).trim()}
        </h2>
      );
    }
    const lines = block.split('\n').map((l) => l.trim());
    if (lines.every((l) => l.startsWith('- ') || l.startsWith('* '))) {
      return (
        <ul key={index} className="list-disc space-y-1.5 pl-6 text-muted-light">
          {lines.map((line, i) => (
            <li key={i}>{line.slice(2).trim()}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={index} className="text-muted-light">
        {block}
      </p>
    );
  });
}

export default async function InsightArticlePage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getInsightPosts().find((p) => p.slug === slug);
  if (!post) notFound();

  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite pb-16 pt-24 text-charcoal sm:pb-24 sm:pt-28">
      <JsonLd
        id="jsonld-insight-post"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Insights', path: '/insights' },
              { name: post.title, path: `/insights/${post.slug}` },
            ]),
            ...(post.draft
              ? [
                  {
                    '@type': 'WebPage',
                    '@id': `${baseUrl}/insights/${post.slug}#webpage`,
                    url: `${baseUrl}/insights/${post.slug}`,
                    name: post.seoTitle,
                    description: post.seoDescription,
                  },
                ]
              : [
                  {
                    '@type': 'BlogPosting',
                    '@id': `${baseUrl}/insights/${post.slug}#post`,
                    headline: post.title,
                    description: post.summary,
                    articleSection: post.category,
                    keywords: post.tags,
                    datePublished: post.date,
                    dateModified: post.date,
                    author: {
                      '@type': 'Person',
                      name: post.author,
                    },
                    publisher: { '@id': getOrganizationId() },
                    mainEntityOfPage: {
                      '@type': 'WebPage',
                      '@id': `${baseUrl}/insights/${post.slug}`,
                    },
                  },
                ]),
          ],
        }}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/insights"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted-light hover:text-charcoal"
        >
          <ArrowLeft strokeWidth={1.5} className="h-3.5 w-3.5" />
          <span>All insights</span>
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-electric">{post.category}</span>
          <time dateTime={post.date} className="font-mono text-xs tabular-nums text-muted-light">
            {post.date}
          </time>
          {post.draft && <PlaceholderBadge label="[OWNER TO SUPPLY]" />}
        </div>

        <h1 className="mt-4 font-heading text-3xl font-medium text-charcoal sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-muted-light">{post.author}</p>

        <div className="mt-8 space-y-4 border-t border-charcoal/[0.08] pt-8 text-base leading-relaxed text-charcoal">
          <p>{post.summary}</p>
          {renderMarkdownBlocks(post.body)}
        </div>

        <div className="mt-10 flex flex-wrap gap-6 border-t border-charcoal/[0.08] pt-6 text-sm">
          <Link href="/qura" className="font-heading font-medium text-electric hover:text-charcoal">
            Explore QurA-I platform →
          </Link>
          <Link href="/labs" className="font-heading font-medium text-electric hover:text-charcoal">
            Explore Thynx Labs services →
          </Link>
        </div>
      </div>
    </article>
  );
}
