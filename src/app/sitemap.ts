import type { MetadataRoute } from 'next';
import { getInsightPosts, getServicesContent } from '@/lib/content';
import { getSiteBaseUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteBaseUrl();
  const staticRoutes = [
    '',
    '/qura',
    '/qura/pod',
    '/qura/connect',
    '/labs',
    '/technology',
    '/about',
    '/team',
    '/recognition',
    '/insights',
    '/contact',
    '/privacy',
    '/terms',
  ];

  const serviceRoutes = getServicesContent().map((s) => `/labs/${s.slug}`);
  const insightRoutes = getInsightPosts().map((p) => `/insights/${p.slug}`);
  const now = new Date();

  return [...staticRoutes, ...serviceRoutes, ...insightRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route.startsWith('/qura') ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route.startsWith('/qura') || route === '/labs' ? 0.9 : 0.7,
  }));
}
