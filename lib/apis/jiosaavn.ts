// ============================================
// 13. lib/apis/jiosaavn.ts
// ============================================
import axios from 'axios';

export const jiosaavnAPI = {
  async search(query: string, language = 'hindi') {
    try {
      const { data } = await axios.get('https://www.jiosaavn.com/api.php', {
        params: {
          __call: 'search.getResults',
          q: query,
          _format: 'json',
          _marker: 0,
          api_version: 4,
          ctx: 'web6dot0',
          n: 20,
          p: 1
        }
      });
      
      return data.results?.map((track: any) => ({
        id: `jiosaavn_${track.id}`,
        title: track.title,
        artist: track.more_info?.artistMap?.primary_artists?.map((a: any) => a.name).join(', ') || track.subtitle,
        duration: parseInt(track.more_info?.duration || '0'),
        url: track.more_info?.encrypted_media_url || track.media_url,
        artwork: track.image?.replace('150x150', '500x500'),
        source: 'jiosaavn',
        language
      })) || [];
    } catch (error) {
      console.error('JioSaavn API error:', error);
      return [];
    }
  },

  async getTrending(language = 'hindi') {
    try {
      const { data } = await axios.get('https://www.jiosaavn.com/api.php', {
        params: {
          __call: 'content.getTrending',
          api_version: 4,
          _format: 'json',
          ctx: 'web6dot0',
          entity_type: 'song',
          entity_language: language
        }
      });
      
      return data?.map((track: any) => ({
        id: `jiosaavn_${track.id}`,
        title: track.title,
        artist: track.subtitle,
        duration: parseInt(track.more_info?.duration || '0'),
        url: track.more_info?.encrypted_media_url,
        artwork: track.image?.replace('150x150', '500x500'),
        source: 'jiosaavn',
        language
      })) || [];
    } catch (error) {
      console.error('JioSaavn trending error:', error);
      return [];
    }
  }
};