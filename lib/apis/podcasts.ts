// ============================================
// 16. lib/apis/podcasts.ts
// ============================================
import axios from 'axios';

export const podcastAPI = {
  async search(query: string) {
    try {
      const { data } = await axios.get('https://api.podcastindex.org/api/1.0/search/byterm', {
        params: { q: query, max: 20 },
        headers: {
          'X-Auth-Date': Math.floor(Date.now() / 1000).toString(),
          'X-Auth-Key': process.env.PODCAST_API_KEY || '',
          'User-Agent': 'VikiMusic/1.0'
        }
      });
      
      return data.feeds?.map((podcast: any) => ({
        id: `podcast_${podcast.id}`,
        title: podcast.title,
        artist: podcast.author || 'Podcast',
        duration: 0,
        url: podcast.url,
        artwork: podcast.image,
        source: 'podcast',
        description: podcast.description
      })) || [];
    } catch (error) {
      console.error('Podcast API error:', error);
      return [];
    }
  }
};