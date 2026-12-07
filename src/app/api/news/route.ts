import { NextResponse, type NextRequest } from 'next/server';
import { fetchTechHealthNews } from '@/lib/news';
import { parseBlogTopic } from '@/lib/news-topics';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const topic = parseBlogTopic(searchParams.get('topic'));
  const q = searchParams.get('q') ?? '';
  const pageRaw = Number(searchParams.get('page') ?? '1');
  const page = Number.isFinite(pageRaw) ? Math.min(5, Math.max(1, Math.trunc(pageRaw))) : 1;

  const feed = await fetchTechHealthNews({ topic, query: q, page });

  return NextResponse.json(feed, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=86400',
    },
  });
}
