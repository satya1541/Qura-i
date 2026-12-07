export type BlogTopicId = 'all' | 'iot-devices' | 'digital-health' | 'clinical-ai';

export interface BlogTopic {
  id: BlogTopicId;
  label: string;
  shortLabel: string;
  description: string;
}

export const BLOG_TOPICS: readonly BlogTopic[] = [
  {
    id: 'all',
    label: 'All IoT & HealthTech',
    shortLabel: 'All Topics',
    description: 'Connected medical hardware, IoT/AIoT sensors, digital health, and clinical systems.',
  },
  {
    id: 'iot-devices',
    label: 'IoT & Medical Sensors',
    shortLabel: 'IoT & Sensors',
    description: 'Edge devices, medical telemetry hardware, wearables, and connected embedded systems.',
  },
  {
    id: 'digital-health',
    label: 'Digital Health & Telehealth',
    shortLabel: 'Telehealth',
    description: 'Remote patient monitoring, virtual consultations, and connected primary care platforms.',
  },
  {
    id: 'clinical-ai',
    label: 'Clinical & Edge AI',
    shortLabel: 'Clinical AI',
    description: 'AI-assisted clinical diagnostics, waveform analytics, and hospital automation.',
  },
] as const;

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string | null;
  sourceName: string;
  author: string | null;
  publishedAt: string;
  topicId: BlogTopicId;
}

export interface NewsFeedResult {
  status: 'ok' | 'unconfigured' | 'error';
  topic: BlogTopicId;
  query: string;
  page: number;
  hasMore: boolean;
  totalResults: number;
  fetchedAt: string;
  articles: NewsArticle[];
  message?: string;
}

export function parseBlogTopic(raw: string | null | undefined): BlogTopicId {
  if (raw === 'iot-devices' || raw === 'digital-health' || raw === 'clinical-ai') {
    return raw;
  }
  return 'all';
}
