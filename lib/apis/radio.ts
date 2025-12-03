// ============================================
// 15. lib/apis/radio.ts
// ============================================
import axios from 'axios';

export const radioAPI = {
  async search(query: string) {
    try {
      const { data } = await axios.get('https://de1.api.radio-browser.info/json/stations/search', {
        params: {
          name: query,
          limit: 20,
          order: 'votes',
          reverse: true
        }
      });
      
      return data.map((station: any) => ({
        id: `radio_${station.stationuuid}`,
        title: station.name,
        artist: station.country || 'Radio Station',
        duration: 0,
        url: station.url_resolved || station.url,
        artwork: station.favicon || '/radio-placeholder.png',
        source: 'radio',
        isLive: true
      }));
    } catch (error) {
      console.error('Radio API error:', error);
      return [];
    }
  },

  async getTrending() {
    try {
      const { data } = await axios.get('https://de1.api.radio-browser.info/json/stations/topvote/20');
      
      return data.map((station: any) => ({
        id: `radio_${station.stationuuid}`,
        title: station.name,
        artist: station.country || 'Radio Station',
        duration: 0,
        url: station.url_resolved || station.url,
        artwork: station.favicon || '/radio-placeholder.png',
        source: 'radio',
        isLive: true
      }));
    } catch (error) {
      console.error('Radio trending error:', error);
      return [];
    }
  }
};