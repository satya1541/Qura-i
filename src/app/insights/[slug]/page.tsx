import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getInsightPosts } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getInsightPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getInsightPosts().find((p) => p.slug === slug);
  if (!post) return { title: 'Insights | ThynxAI' };
  return buildPageMetadata({
    title: post.seoTitle,
    description: post.seoDescription,
    path: `/insights/${post.slug}`,
  });
}

export default async function InsightArticlePage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getInsightPosts().find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <article className="bg-offwhite pb-16 pt-24 text-charcoal sm:pb-24 sm:pt-28">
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
          <p className="text-muted-light">{post.body}</p>
        </div>
      </div>
    </article>
  );
}
