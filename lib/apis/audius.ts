// ============================================
// 11. lib/apis/audius.ts
// ============================================
import axios from 'axios';

const AUDIUS_HOST = process.env.AUDIUS_API_HOST || 'https://discoveryprovider.audius.co';

export const audiusAPI = {
  async search(query: string) {
    const { data } = await axios.get(`${AUDIUS_HOST}/v1/tracks/search`, {
      params: { query, limit: 20 }
    });
    return data.data.map((track: any) => ({
      id: `audius_${track.id}`,
      title: track.title,
      artist: track.user.name,
      duration: track.duration,
      url: `${AUDIUS_HOST}/v1/tracks/${track.id}/stream`,
      artwork: track.artwork?.['480x480'] || track.artwork?.['150x150'],
      source: 'audius'
    }));
  },

  async getTrending() {
    const { data } = await axios.get(`${AUDIUS_HOST}/v1/tracks/trending`, {
      params: { limit: 20 }
    });
    return data.data.map((track: any) => ({
      id: `audius_${track.id}`,
      title: track.title,
      artist: track.user.name,
      duration: track.duration,
      url: `${AUDIUS_HOST}/v1/tracks/${track.id}/stream`,
      artwork: track.artwork?.['480x480'],
      source: 'audius'
    }));
  }
};