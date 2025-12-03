import axios from 'axios';

const GAANA_BASE = 'https://api.gaana.com';

export async function searchGaana(query: string, limit = 20) {
  try {
    // Using Gaana's public search API
    const response = await axios.get(`${GAANA_BASE}/search`, {
      params: {
        q: query,
        type: 'song',
        limit: limit,
      },
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    return response.data.tracks?.map((track: any) => ({
      id: `gaana_${track.track_id}`,
      title: track.track_title,
      artist: track.artist?.[0]?.name || 'Unknown',
      artwork: track.artwork_large || track.artwork,
      duration: track.duration || 0,
      genre: track.genre || 'Indian',
      language: track.language || 'Hindi',
      streamUrl: track.stream_url,
      source: 'gaana',
    })) || [];
  } catch (error) {
    console.error('Gaana API Error:', error);
    return [];
  }
}