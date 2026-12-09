'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink, Loader2, Newspaper, RotateCcw, Search, X } from 'lucide-react';
import { StaggerCard, StaggerGroup } from '@/components/motion/scroll-reveal';
import {
  BLOG_TOPICS,
  type BlogTopicId,
  type NewsArticle,
  type NewsFeedResult,
} from '@/lib/news-topics';

interface BlogFeedClientProps {
  initialFeed: NewsFeedResult;
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatArticleDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Recent';
    return DATE_FORMATTER.format(d);
  } catch {
    return 'Recent';
  }
}

function ArticleThumbnail({
  src,
  alt,
  sourceName,
  featured = false,
}: {
  src: string | null;
  alt: string;
  sourceName: string;
  featured?: boolean;
}) {
  const [broken, setBroken] = useState(false);

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-navy ${
        featured ? 'min-h-[240px]' : 'min-h-[180px]'
      }`}
    >
      {/* Placeholder layer visible before load completes or if remote publisher blocks hotlinking */}
      <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-white">
        <Newspaper strokeWidth={1.4} className="h-7 w-7 text-pod-led-cyan" />
        <span className="font-mono text-xs tracking-wide text-muted-dark">{sourceName}</span>
      </div>

      {src && !broken && (
        /* eslint-disable-next-line @next/next/no-img-element -- External NewsAPI publisher domains vary per headline; native img + HTTPS allowlist + onError fallback prevents domain config errors. */
        <img
          src={src}
          alt={alt}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="absolute inset-0 z-10 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      )}
    </div>
  );
}

export function BlogFeedClient({ initialFeed }: BlogFeedClientProps) {
  const [feed, setFeed] = useState<NewsFeedResult>(initialFeed);
  const [topic, setTopic] = useState<BlogTopicId>(initialFeed.topic);
  const [searchInput, setSearchInput] = useState(initialFeed.query);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  async function loadFeed(nextTopic: BlogTopicId, nextQuery: string, page = 1, append = false) {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const params = new URLSearchParams({
        topic: nextTopic,
        page: String(page),
      });
      if (nextQuery.trim()) {
        params.set('q', nextQuery.trim());
      }
      const res = await fetch(`/api/news?${params.toString()}`);
      const data = (await res.json()) as NewsFeedResult;

      if (append && data.status === 'ok') {
        setFeed((prev) => {
          const seen = new Set(prev.articles.map((a) => a.id));
          const merged = [...prev.articles];
          for (const item of data.articles) {
            if (!seen.has(item.id)) {
              merged.push(item);
              seen.add(item.id);
            }
          }
          return {
            ...data,
            articles: merged,
          };
        });
      } else {
        setFeed(data);
      }
    } catch {
      if (!append) {
        setFeed((prev) => ({
          ...prev,
          status: 'error',
          message: 'Unable to fetch the latest headlines right now. Please try again shortly.',
          articles: [],
          hasMore: false,
        }));
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  const handleTopicChange = (nextTopic: BlogTopicId) => {
    setTopic(nextTopic);
    void loadFeed(nextTopic, searchInput, 1, false);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void loadFeed(topic, searchInput, 1, false);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    void loadFeed(topic, '', 1, false);
  };

  const featuredArticle: NewsArticle | null = feed.articles[0] ?? null;
  const gridArticles = feed.articles.slice(1);
  const activeTopicMeta = BLOG_TOPICS.find((t) => t.id === topic) ?? BLOG_TOPICS[0];

  return (
    <section id="blog-feed" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Controls Toolbar: Topic Filters + Keyword Search */}
        <div className="flex flex-col justify-between gap-4 border-b border-charcoal/[0.08] pb-6 lg:flex-row lg:items-center">
          <div
            role="group"
            aria-label="Filter news by IoT and HealthTech topic"
            className="flex flex-wrap items-center gap-2"
          >
            {BLOG_TOPICS.map((t) => {
              const selected = t.id === topic;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-topic-tab={t.id}
                  aria-pressed={selected}
                  disabled={loading}
                  onClick={() => handleTopicChange(t.id)}
                  className={`rounded-lg border px-3.5 py-2 font-heading text-xs font-medium transition-colors duration-150 ${
                    selected
                      ? 'border-navy bg-navy text-white'
                      : 'border-charcoal/12 bg-surface-light text-muted-light hover:border-charcoal/30 hover:text-charcoal'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex w-full items-center gap-2 lg:w-auto lg:min-w-[340px]">
            <div className="relative flex-1">
              <Search
                strokeWidth={1.6}
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-light"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search wearables, AIoT, telehealth..."
                aria-label="Search IoT and HealthTech news"
                className="h-10 w-full rounded-lg border border-charcoal/15 bg-surface-light pl-9 pr-8 text-sm text-charcoal placeholder:text-muted-light/70 focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/20"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-light hover:text-charcoal"
                >
                  <X strokeWidth={1.6} className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-electric px-4 font-heading text-xs font-medium text-white transition-colors duration-150 hover:bg-electric-hover disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Filter'}
            </button>
          </form>
        </div>

        {/* Feed Status & Attribution Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-light">
          <p>{activeTopicMeta.description}</p>
          <div className="flex items-center gap-4 font-mono">
            {feed.status === 'ok' && (
              <span>{`${feed.articles.length} headlines`}</span>
            )}
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-xl border border-charcoal/10 bg-surface-light"
              />
            ))}
          </div>
        )}

        {/* Unconfigured / Error / Empty States */}
        {!loading && feed.status !== 'ok' && (
          <div
            data-testid="blog-feed-status"
            className="mt-8 rounded-2xl border border-charcoal/12 bg-surface-light p-8 text-center"
          >
            <Newspaper strokeWidth={1.5} className="mx-auto h-7 w-7 text-electric" />
            <h2 className="mt-3 font-heading text-lg font-medium text-charcoal">
              {feed.status === 'unconfigured'
                ? 'NewsAPI key required on server'
                : 'Live news feed temporarily unavailable'}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted-light">
              {feed.message ?? 'Please retry in a moment or inspect Thynx Labs and QurA-I platform pages.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => void loadFeed(topic, searchInput, 1, false)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy px-4 font-heading text-xs font-medium text-white hover:bg-electric"
              >
                <RotateCcw strokeWidth={1.6} className="h-3.5 w-3.5" />
                <span>Retry feed</span>
              </button>
              <Link
                href="/labs"
                className="inline-flex h-10 items-center rounded-lg border border-charcoal/15 bg-offwhite px-4 font-heading text-xs font-medium text-charcoal hover:border-electric"
              >
                Explore Thynx Labs
              </Link>
            </div>
          </div>
        )}

        {!loading && feed.status === 'ok' && feed.articles.length === 0 && (
          <div className="mt-8 rounded-2xl border border-charcoal/12 bg-surface-light p-8 text-center">
            <h2 className="font-heading text-lg font-medium text-charcoal">
              No matching IoT or HealthTech headlines found
            </h2>
            <p className="mt-2 text-sm text-muted-light">
              Try clearing your keyword filter or switching back to All IoT &amp; HealthTech.
            </p>
            <button
              type="button"
              onClick={() => {
                setTopic('all');
                setSearchInput('');
                void loadFeed('all', '', 1, false);
              }}
              className="mt-4 inline-flex h-10 items-center rounded-lg bg-navy px-4 font-heading text-xs font-medium text-white hover:bg-electric"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Lead Story + Article Grid */}
        {!loading && feed.status === 'ok' && featuredArticle && (
          <div className="mt-8 space-y-10" data-testid="blog-articles-container">
            {/* Lead Story Card */}
            <article className="group grid overflow-hidden rounded-2xl border border-charcoal/10 bg-surface-light shadow-xs transition-all duration-200 hover:border-charcoal/20 hover:shadow-md lg:grid-cols-12">
              <div className="aspect-[16/9] w-full overflow-hidden bg-navy lg:col-span-7 lg:aspect-auto">
                <ArticleThumbnail
                  key={featuredArticle.id}
                  src={featuredArticle.imageUrl}
                  alt={featuredArticle.title}
                  sourceName={featuredArticle.sourceName}
                  featured
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="rounded bg-electric-soft px-2.5 py-1 font-heading font-medium text-electric">
                      {featuredArticle.sourceName}
                    </span>
                    <time
                      dateTime={featuredArticle.publishedAt}
                      className="font-mono tabular-nums text-muted-light"
                    >
                      {formatArticleDate(featuredArticle.publishedAt)}
                    </time>
                  </div>
                  <h2 className="mt-4 font-heading text-2xl font-medium leading-snug text-charcoal transition-colors duration-150 group-hover:text-electric">
                    <a
                      href={featuredArticle.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {featuredArticle.title}
                    </a>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
                    {featuredArticle.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-charcoal/[0.08] pt-4 text-xs">
                  <span className="truncate pr-3 text-muted-light">
                    {featuredArticle.author || featuredArticle.sourceName}
                  </span>
                  <a
                    href={featuredArticle.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 font-heading font-medium text-electric hover:text-charcoal"
                  >
                    <span>Read full story</span>
                    <ExternalLink strokeWidth={1.6} className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </article>

            {/* Secondary Stories 3-Column Editorial Grid */}
            {gridArticles.length > 0 && (
              <StaggerGroup
                key={`${feed.topic}-${feed.query}`}
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {gridArticles.map((article, idx) => (
                  <StaggerCard key={article.id} index={idx} fast className="flex">
                    <article className="group flex w-full flex-col justify-between overflow-hidden rounded-xl border border-charcoal/10 bg-surface-light transition-all duration-200 hover:-translate-y-0.5 hover:border-charcoal/20 hover:shadow-md">
                    <div>
                      <div className="aspect-[16/9] w-full overflow-hidden bg-navy">
                        <ArticleThumbnail
                          key={article.id}
                          src={article.imageUrl}
                          alt={article.title}
                          sourceName={article.sourceName}
                        />
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-heading font-medium text-electric">
                            {article.sourceName}
                          </span>
                          <time
                            dateTime={article.publishedAt}
                            className="shrink-0 font-mono tabular-nums text-muted-light"
                          >
                            {formatArticleDate(article.publishedAt)}
                          </time>
                        </div>
                        <h3 className="mt-2.5 font-heading text-base font-medium leading-snug text-charcoal transition-colors duration-150 group-hover:text-electric">
                          <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {article.title}
                          </a>
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-light">
                          {article.description}
                        </p>
                      </div>
                    </div>

                    <div className="mx-5 mb-5 flex items-center justify-between border-t border-charcoal/[0.08] pt-3.5 text-xs">
                      <span className="truncate pr-2 text-muted-light">
                        {article.author ? article.author : 'External dispatch'}
                      </span>
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-heading font-medium text-electric hover:text-charcoal"
                      >
                        <span>Read</span>
                        <ArrowRight strokeWidth={1.6} className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    </article>
                  </StaggerCard>
                ))}
              </StaggerGroup>
            )}

            {/* Pagination + Publisher Notice */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-charcoal/[0.08] pt-8 sm:flex-row">
              <p className="text-xs text-muted-light">
                Coverage sourced from global IoT, wearable sensor, telehealth, and clinical AI publishers.
              </p>
              {feed.hasMore && (
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => void loadFeed(topic, searchInput, feed.page + 1, true)}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-charcoal/15 bg-surface-light px-5 font-heading text-xs font-medium text-charcoal transition-colors duration-150 hover:border-electric hover:text-electric disabled:opacity-60"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Loading more...</span>
                    </>
                  ) : (
                    <span>Load more stories</span>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
