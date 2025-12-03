// ============================================
// 12. lib/apis/jamendo.ts
// ============================================
import axios from 'axios';

const JAMENDO_CLIENT_ID = process.env.JAMENDO_CLIENT_ID;

export const jamendoAPI = {
  async search(query: string) {
    const { data } = await axios.get('https://api.jamendo.com/v3.0/tracks', {
      params: {
        client_id: JAMENDO_CLIENT_ID,
        search: query,
        limit: 20,
        audioformat: 'mp32'
      }
    });
    return data.results.map((track: any) => ({
      id: `jamendo_${track.id}`,
      title: track.name,
      artist: track.artist_name,
      duration: track.duration,
      url: track.audio,
      artwork: track.image,
      source: 'jamendo'
    }));
  },

  async getTrending() {
    const { data } = await axios.get('https://api.jamendo.com/v3.0/tracks', {
      params: {
        client_id: JAMENDO_CLIENT_ID,
        order: 'popularity_week',
        limit: 20,
        audioformat: 'mp32'
      }
    });
    return data.results.map((track: any) => ({
      id: `jamendo_${track.id}`,
      title: track.name,
      artist: track.artist_name,
      duration: track.duration,
      url: track.audio,
      artwork: track.image,
      source: 'jamendo'
    }));
  }
};