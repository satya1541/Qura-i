import { BLOG_TOPICS, type BlogTopicId, type NewsArticle, type NewsFeedResult } from './news-topics';

interface RawNewsApiArticle {
  source?: { id?: string | null; name?: string | null };
  author?: string | null;
  title?: string | null;
  description?: string | null;
  url?: string | null;
  urlToImage?: string | null;
  publishedAt?: string | null;
}

interface RawNewsApiResponse {
  status?: string;
  code?: string;
  message?: string;
  totalResults?: number;
  articles?: RawNewsApiArticle[];
}

const TOPIC_QUERIES: Record<BlogTopicId, string> = {
  all: '("IoT" OR "Internet of Things" OR "AIoT" OR "telehealth" OR "telemedicine" OR "digital health" OR "healthtech" OR "health tech" OR "remote patient monitoring" OR "medical device" OR "wearable health") AND ("healthcare" OR "medical" OR "health" OR "clinical" OR "patient" OR "sensor")',
  'iot-devices':
    '("IoT" OR "Internet of Things" OR "AIoT" OR "edge AI" OR "wearable sensor" OR "smart sensor" OR "medical device") AND ("healthcare" OR "medical" OR "clinical" OR "monitoring" OR "patient" OR "hospital" OR "sensor")',
  'digital-health':
    '("telehealth" OR "telemedicine" OR "digital health" OR "remote patient monitoring" OR "healthtech" OR "health tech") AND ("clinic" OR "hospital" OR "patient" OR "care" OR "healthcare" OR "medical")',
  'clinical-ai':
    '("clinical AI" OR "medical AI" OR "healthcare AI" OR "edge AI" OR "medical diagnostics" OR "patient monitoring") AND ("health" OR "healthcare" OR "medical" OR "patient" OR "clinical" OR "device")',
};

const TECH_IOT_SIGNAL =
  /\b(iot|aiot|internet of things|wearable|smartwatch|sensor|sensors|embedded|edge ai|edge computing|connected device|biometric|telehealth|telemedicine|remote patient|digital health|healthtech|health tech|medtech|medical device|diagnostics|monitoring)\b/i;

const HEALTH_SIGNAL =
  /\b(health|healthcare|medical|clinical|patient|patients|hospital|hospitals|clinic|clinics|biometric|vital|vitals|diagnostic|diagnostics|telehealth|telemedicine|medtech|healthtech|wearable|therapy)\b/i;

const EXCLUDE_DOMAINS =
  'pypi.org,npmjs.com,rubygems.org,crates.io,github.com,marketscreener.com,stocktitan.net,biztoc.com';

const PAGE_DISPLAY_SIZE = 10;

const TITLE_DOMAIN_SIGNAL =
  /\b(iot|aiot|internet of things|health|healthcare|healthtech|health tech|medtech|medical|clinical|patient|patients|hospital|hospitals|telehealth|telemedicine|wearable|wearables|smartwatch|sensor|sensors|embedded|edge ai|diagnostic|diagnostics|biometric|biotech|digital care|remote care|monitoring|device|devices)\b/i;

function sanitizeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeArticleUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function isRelevantArticle(title: string, description: string, isCustomSearch: boolean): boolean {
  const hay = `${title} ${description}`;
  if (isCustomSearch) {
    return HEALTH_SIGNAL.test(hay) || TECH_IOT_SIGNAL.test(hay);
  }
  return TITLE_DOMAIN_SIGNAL.test(title) && TECH_IOT_SIGNAL.test(hay) && HEALTH_SIGNAL.test(hay);
}

function inferTopic(title: string, description: string, requestedTopic: BlogTopicId): BlogTopicId {
  if (requestedTopic !== 'all') return requestedTopic;
  const hay = `${title} ${description}`;
  if (/\b(iot|aiot|sensor|wearable|embedded|hardware|device)\b/i.test(hay)) return 'iot-devices';
  if (/\b(telehealth|telemedicine|remote patient|virtual care|digital health)\b/i.test(hay)) {
    return 'digital-health';
  }
  if (/\b(clinical ai|medical ai|edge ai|diagnostic|triage)\b/i.test(hay)) return 'clinical-ai';
  return 'all';
}

function normalizeTitleKey(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function getTopicMeta(id: BlogTopicId) {
  return BLOG_TOPICS.find((t) => t.id === id) ?? BLOG_TOPICS[0];
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const NEWS_REVALIDATE_SECONDS = 604800; // 7 days

function getWeeklyWindowStart(): string {
  const currentBucketStart = Math.floor(Date.now() / WEEK_MS) * WEEK_MS;
  return new Date(currentBucketStart - WEEK_MS).toISOString().slice(0, 10);
}

/**
 * Fetches curated IoT & HealthTech stories via NewsAPI on the server with 7-day (604800s) ISR caching.
 * Never leaks NEWS_API_KEY to browser clients and handles missing keys or upstream quotas cleanly.
 */
export async function fetchTechHealthNews({
  topic = 'all',
  query = '',
  page = 1,
}: {
  topic?: BlogTopicId;
  query?: string;
  page?: number;
} = {}): Promise<NewsFeedResult> {
  const safePage = Number.isFinite(page) ? Math.min(5, Math.max(1, Math.trunc(page))) : 1;
  const cleanQuery = query.trim().slice(0, 80);
  const fetchedAt = new Date().toISOString();

  const apiKey = process.env.NEWS_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 'unconfigured',
      topic,
      query: cleanQuery,
      page: safePage,
      hasMore: false,
      totalResults: 0,
      fetchedAt,
      articles: [],
      message: 'Live industry news feed is awaiting NEWS_API_KEY configuration on the server.',
    };
  }

  const sanitizedSearch = cleanQuery.replace(/["\\]/g, ' ').trim();
  const baseTopicQuery = TOPIC_QUERIES[topic] ?? TOPIC_QUERIES.all;
  const effectiveQuery = sanitizedSearch
    ? `("${sanitizedSearch}") AND ("IoT" OR "health" OR "healthcare" OR "medical" OR "telehealth" OR "healthtech" OR "sensor" OR "wearable")`
    : baseTopicQuery;

  const queryNewsApi = async (includeWeeklyFrom: boolean) => {
    const params = new URLSearchParams({
      q: effectiveQuery,
      searchIn: 'title,description',
      excludeDomains: EXCLUDE_DOMAINS,
      language: 'en',
      sortBy: sanitizedSearch ? 'relevancy' : 'publishedAt',
      pageSize: '28',
      page: String(safePage),
    });
    if (includeWeeklyFrom && !sanitizedSearch) {
      params.set('from', getWeeklyWindowStart());
    }

    const res = await fetch(`https://newsapi.org/v2/everything?${params.toString()}`, {
      headers: {
        'X-Api-Key': apiKey,
      },
      next: { revalidate: NEWS_REVALIDATE_SECONDS },
    });
    const data = (await res.json()) as RawNewsApiResponse;
    return { res, data };
  };

  try {
    const initial = await queryNewsApi(true);
    const { res } = initial;
    let { data } = initial;
    if (!res.ok || data.status !== 'ok') {
      return {
        status: 'error',
        topic,
        query: cleanQuery,
        page: safePage,
        hasMore: false,
        totalResults: 0,
        fetchedAt,
        articles: [],
        message: data.message ?? `NewsAPI returned status ${res.status}.`,
      };
    }

    const extractCleanArticles = (rawArticles: RawNewsApiArticle[] = []) => {
      const seenTitles = new Set<string>();
      const out: NewsArticle[] = [];
      for (const raw of rawArticles) {
        const title = raw.title?.trim() ?? '';
        const safeUrl = sanitizeArticleUrl(raw.url);
        if (!title || title === '[Removed]' || !safeUrl) continue;

        const description = raw.description?.trim() ?? '';
        if (!description || description === '[Removed]') continue;
        if (!isRelevantArticle(title, description, Boolean(sanitizedSearch))) continue;

        const titleKey = normalizeTitleKey(title);
        if (!titleKey || seenTitles.has(titleKey)) continue;
        seenTitles.add(titleKey);

        out.push({
          id: safeUrl,
          title,
          description,
          url: safeUrl,
          imageUrl: sanitizeImageUrl(raw.urlToImage),
          sourceName: raw.source?.name?.trim() || 'Industry Dispatch',
          author: raw.author?.trim() || null,
          publishedAt: raw.publishedAt || fetchedAt,
          topicId: inferTopic(title, description, topic),
        });

        if (out.length >= PAGE_DISPLAY_SIZE) break;
      }
      return out;
    };

    let articles = extractCleanArticles(data.articles);

    // If a narrow topic week returns sparse results, widen gracefully to the broader 30-day window.
    if (articles.length < 4 && !sanitizedSearch && safePage === 1) {
      const fallback = await queryNewsApi(false);
      if (fallback.res.ok && fallback.data.status === 'ok') {
        const widened = extractCleanArticles(fallback.data.articles);
        if (widened.length > articles.length) {
          articles = widened;
          data = fallback.data;
        }
      }
    }

    const total = Number(data.totalResults ?? articles.length);
    const hasMore = articles.length > 0 && safePage < 5 && safePage * 28 < Math.min(total, 100);

    return {
      status: 'ok',
      topic,
      query: cleanQuery,
      page: safePage,
      hasMore,
      totalResults: total,
      fetchedAt,
      articles,
    };
  } catch (err) {
    return {
      status: 'error',
      topic,
      query: cleanQuery,
      page: safePage,
      hasMore: false,
      totalResults: 0,
      fetchedAt,
      articles: [],
      message: err instanceof Error ? err.message : 'Unable to reach NewsAPI.',
    };
  }
}
