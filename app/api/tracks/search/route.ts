// ============================================
// 20. app/api/tracks/search/route.ts
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { audiusAPI } from '@/lib/apis/audius';
import { jamendoAPI } from '@/lib/apis/jamendo';
import { jiosaavnAPI } from '@/lib/apis/jiosaavn';
import { soundcloudAPI } from '@/lib/apis/soundcloud';
import { cacheGet, cacheSet } from '@/lib/cache';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || '';
  const source = searchParams.get('source') || 'all';
  const language = searchParams.get('language') || 'hindi';

  const cacheKey = `search_${source}_${query}_${language}`;
  const cached = cacheGet(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    let results: any[] = [];

    if (source === 'all') {
      const [audius, jamendo, jiosaavn, soundcloud] = await Promise.allSettled([
        audiusAPI.search(query),
        jamendoAPI.search(query),
        jiosaavnAPI.search(query, language),
        soundcloudAPI.search(query)
      ]);

      results = [
        ...(audius.status === 'fulfilled' ? audius.value : []),
        ...(jamendo.status === 'fulfilled' ? jamendo.value : []),
        ...(jiosaavn.status === 'fulfilled' ? jiosaavn.value : []),
        ...(soundcloud.status === 'fulfilled' ? soundcloud.value : [])
      ];
    } else {
      switch (source) {
        case 'audius':
          results = await audiusAPI.search(query);
          break;
        case 'jamendo':
          results = await jamendoAPI.search(query);
          break;
        case 'jiosaavn':
          results = await jiosaavnAPI.search(query, language);
          break;
        case 'soundcloud':
          results = await soundcloudAPI.search(query);
          break;
      }
    }

    cacheSet(cacheKey, results);
    return NextResponse.json(results);
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}