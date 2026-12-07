import type { Metadata } from 'next';

const DEFAULT_SITE_URL = 'https://qura.thynxai.com';
const DEFAULT_OG_IMAGE = '/images/generated/pod-hero-twilight.webp';
const DEFAULT_OG_WIDTH = 1376;
const DEFAULT_OG_HEIGHT = 768;

export function getSiteBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const raw = configured && configured.length > 0 ? configured : DEFAULT_SITE_URL;
  return raw
    .replace(/\/+$/, '')
    .replace(/^https?:\/\/www\.qura\.thynxai\.com$/i, 'https://qura.thynxai.com');
}

export function getOrganizationId(): string {
  return `${getSiteBaseUrl()}/#organization`;
}

export function getWebsiteId(): string {
  return `${getSiteBaseUrl()}/#website`;
}

export function buildBreadcrumbListJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  const baseUrl = getSiteBaseUrl();
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, idx) => {
      const normalized = entry.path.startsWith('/') ? entry.path : `/${entry.path}`;
      const url = `${baseUrl}${normalized === '/' ? '' : normalized}`;
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: entry.name,
        item: url,
      };
    }),
  };
}

interface BuildMetadataInput {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  siteName?: 'QurA-I' | 'Thynx Labs' | 'ThynxAI';
  ogType?: 'website' | 'article';
  publishedTime?: string;
  authors?: string[];
  noIndex?: boolean;
}

function inferSiteName(normalizedPath: string): 'QurA-I' | 'Thynx Labs' | 'ThynxAI' {
  if (normalizedPath === '/qura' || normalizedPath.startsWith('/qura/')) return 'QurA-I';
  if (normalizedPath === '/labs' || normalizedPath.startsWith('/labs/')) return 'Thynx Labs';
  return 'ThynxAI';
}

/**
 * Shared SEO metadata builder guaranteeing per-page canonical URLs,
 * Open Graph tags, Twitter cards, and draft noindex gates without duplication across routes.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  ogImage = DEFAULT_OG_IMAGE,
  ogImageWidth = DEFAULT_OG_WIDTH,
  ogImageHeight = DEFAULT_OG_HEIGHT,
  siteName,
  ogType = 'website',
  publishedTime,
  authors,
  noIndex = false,
}: BuildMetadataInput): Metadata {
  const baseUrl = getSiteBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath === '/' ? '' : normalizedPath}`;
  const resolvedSiteName = siteName ?? inferSiteName(normalizedPath);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? {
          index: false,
          follow: true,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: resolvedSiteName,
      locale: 'en_IN',
      type: ogType,
      ...(ogType === 'article' && publishedTime ? { publishedTime } : {}),
      ...(ogType === 'article' && authors && authors.length > 0 ? { authors } : {}),
      images: [
        {
          url: ogImage,
          width: ogImageWidth,
          height: ogImageHeight,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}
