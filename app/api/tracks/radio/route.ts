import { NextRequest, NextResponse } from 'next/server';
import { radioAPI } from '@/lib/apis/radio';
import { cacheGet, cacheSet } from '@/lib/cache';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  try {
    if (query) {
      const cacheKey = `radio_search_${query}`;
      const cached = cacheGet(cacheKey);
      if (cached) return NextResponse.json(cached);

      const results = await radioAPI.search(query);
      cacheSet(cacheKey, results);
      return NextResponse.json(results);
    } else {
      const cacheKey = 'radio_trending';
      const cached = cacheGet(cacheKey);
      if (cached) return NextResponse.json(cached);

      const results = await radioAPI.getTrending();
      cacheSet(cacheKey, results, 600000);
      return NextResponse.json(results);
    }
  } catch (error) {
    console.error('Radio API error:', error);
    return NextResponse.json({ error: 'Radio fetch failed' }, { status: 500 });
  }
}