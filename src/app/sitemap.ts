import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import {
  getInsightPosts,
  getPagesContent,
  getServicesContent,
  getVerifiedRecognitions,
} from '@/lib/content';
import { getSiteBaseUrl } from '@/lib/seo';

function contentMtimeOrFallback(contentFile: string, fallback: Date): Date {
  try {
    const stat = fs.statSync(path.join(/*turbopackIgnore: true*/ process.cwd(), 'content', contentFile));
    return stat.mtime;
  } catch {
    return fallback;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteBaseUrl();
  const pages = getPagesContent();
  const verifiedRecognitions = getVerifiedRecognitions();
  const fallbackDate = new Date('2026-12-03T00:00:00.000Z');

  const staticRouteSources: Array<{
    route: string;
    contentFile: string;
    include: boolean;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  }> = [
    { route: '', contentFile: 'home.json', include: true, priority: 1.0, changeFrequency: 'weekly' },
    { route: '/qura', contentFile: 'qura-parent.json', include: true, priority: 0.9, changeFrequency: 'weekly' },
    { route: '/qura/pod', contentFile: 'qura-pod.json', include: true, priority: 0.9, changeFrequency: 'weekly' },
    { route: '/qura/move', contentFile: 'qura-move.json', include: true, priority: 0.9, changeFrequency: 'weekly' },
    { route: '/qura/connect', contentFile: 'qura-connect.json', include: true, priority: 0.9, changeFrequency: 'weekly' },
    { route: '/concept', contentFile: 'concept.json', include: true, priority: 0.9, changeFrequency: 'weekly' },
    { route: '/labs', contentFile: 'services.json', include: true, priority: 0.9, changeFrequency: 'weekly' },
    { route: '/technology', contentFile: 'pages.json', include: true, priority: 0.8, changeFrequency: 'monthly' },
    { route: '/about', contentFile: 'pages.json', include: true, priority: 0.8, changeFrequency: 'monthly' },
    { route: '/team', contentFile: 'pages.json', include: true, priority: 0.8, changeFrequency: 'monthly' },
    { route: '/insights', contentFile: 'pages.json', include: true, priority: 0.7, changeFrequency: 'weekly' },
    { route: '/blog', contentFile: 'pages.json', include: true, priority: 0.7, changeFrequency: 'weekly' },
    { route: '/contact', contentFile: 'pages.json', include: true, priority: 0.8, changeFrequency: 'monthly' },
    {
      route: '/recognition',
      contentFile: 'recognitions.json',
      include: verifiedRecognitions.length > 0,
      priority: 0.7,
      changeFrequency: 'monthly',
    },
    {
      route: '/privacy',
      contentFile: 'pages.json',
      include:
        !pages.privacy.heading.includes('[Draft') &&
        !pages.privacy.heading.includes('OWNER TO SUPPLY'),
      priority: 0.4,
      changeFrequency: 'yearly',
    },
    {
      route: '/terms',
      contentFile: 'pages.json',
      include:
        !pages.terms.heading.includes('[Draft') &&
        !pages.terms.heading.includes('OWNER TO SUPPLY'),
      priority: 0.4,
      changeFrequency: 'yearly',
    },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRouteSources
    .filter((entry) => entry.include)
    .map((entry) => ({
      url: `${baseUrl}${entry.route}`,
      lastModified: contentMtimeOrFallback(entry.contentFile, fallbackDate),
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    }));

  const servicesMtime = contentMtimeOrFallback('services.json', fallbackDate);
  const serviceEntries: MetadataRoute.Sitemap = getServicesContent().map((s) => ({
    url: `${baseUrl}/labs/${s.slug}`,
    lastModified: servicesMtime,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const insightEntries: MetadataRoute.Sitemap = getInsightPosts()
    .filter((p) => !p.draft)
    .map((p) => ({
      url: `${baseUrl}/insights/${p.slug}`,
      lastModified: new Date(p.date),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  return [...staticEntries, ...serviceEntries, ...insightEntries];
}
