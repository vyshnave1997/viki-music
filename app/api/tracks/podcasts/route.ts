import { NextRequest, NextResponse } from 'next/server';
import { podcastAPI } from '@/lib/apis/podcasts';
import { cacheGet, cacheSet } from '@/lib/cache';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || 'technology';

  const cacheKey = `podcast_${query}`;
  const cached = cacheGet(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const results = await podcastAPI.search(query);
    cacheSet(cacheKey, results);
    return NextResponse.json(results);
  } catch (error) {
    console.error('Podcast API error:', error);
    return NextResponse.json({ error: 'Podcast fetch failed' }, { status: 500 });
  }
}