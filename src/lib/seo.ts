import type { Metadata } from 'next';

const DEFAULT_SITE_URL = 'https://www.thynxai.com';
const DEFAULT_OG_IMAGE = '/images/generated/pod-hero-twilight.jpg';

export function getSiteBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_SITE_URL;
  return base.replace(/\/+$/, '');
}

interface BuildMetadataInput {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
}

/**
 * Shared SEO metadata builder guaranteeing per-page canonical URLs,
 * Open Graph tags, and Twitter cards with zero duplication across routes.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  ogImage = DEFAULT_OG_IMAGE,
}: BuildMetadataInput): Metadata {
  const baseUrl = getSiteBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath === '/' ? '' : normalizedPath}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'ThynxAI',
      type: 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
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
