import { NextRequest, NextResponse } from 'next/server';
import { audiusAPI } from '@/lib/apis/audius';
import { jamendoAPI } from '@/lib/apis/jamendo';
import { jiosaavnAPI } from '@/lib/apis/jiosaavn';
import { cacheGet, cacheSet } from '@/lib/cache';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const source = searchParams.get('source') || 'all';
  const language = searchParams.get('language') || 'hindi';

  const cacheKey = `trending_${source}_${language}`;
  const cached = cacheGet(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    let results: any[] = [];

    if (source === 'all') {
      const [audius, jamendo, jiosaavn] = await Promise.allSettled([
        audiusAPI.getTrending(),
        jamendoAPI.getTrending(),
        jiosaavnAPI.getTrending(language)
      ]);

      results = [
        ...(audius.status === 'fulfilled' ? audius.value.slice(0, 10) : []),
        ...(jamendo.status === 'fulfilled' ? jamendo.value.slice(0, 10) : []),
        ...(jiosaavn.status === 'fulfilled' ? jiosaavn.value.slice(0, 10) : [])
      ];
    } else {
      switch (source) {
        case 'audius':
          results = await audiusAPI.getTrending();
          break;
        case 'jamendo':
          results = await jamendoAPI.getTrending();
          break;
        case 'jiosaavn':
          results = await jiosaavnAPI.getTrending(language);
          break;
      }
    }

    cacheSet(cacheKey, results, 600000);
    return NextResponse.json(results);
  } catch (error) {
    console.error('Trending error:', error);
    return NextResponse.json({ error: 'Failed to fetch trending' }, { status: 500 });
  }
}