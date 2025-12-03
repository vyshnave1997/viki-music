// ============================================
// 14. lib/apis/soundcloud.ts
// ============================================
import axios from 'axios';

const SC_CLIENT_ID = process.env.SOUNDCLOUD_CLIENT_ID;

export const soundcloudAPI = {
  async search(query: string) {
    try {
      const { data } = await axios.get('https://api-v2.soundcloud.com/search/tracks', {
        params: {
          q: query,
          client_id: SC_CLIENT_ID,
          limit: 20,
          linked_partitioning: 1
        }
      });
      
      return data.collection?.map((track: any) => ({
        id: `soundcloud_${track.id}`,
        title: track.title,
        artist: track.user.username,
        duration: Math.floor(track.duration / 1000),
        url: `${track.uri}/stream?client_id=${SC_CLIENT_ID}`,
        artwork: track.artwork_url?.replace('large', 't500x500'),
        source: 'soundcloud'
      })) || [];
    } catch (error) {
      console.error('SoundCloud API error:', error);
      return [];
    }
  }
};