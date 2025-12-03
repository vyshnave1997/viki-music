export class BackgroundPlayer {
  private audio: HTMLAudioElement | null = null;
  private mediaSession: any = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audio = new Audio();
      this.initMediaSession();
      this.initWakeLock();
    }
  }

  private initMediaSession() {
    if ('mediaSession' in navigator) {
      this.mediaSession = navigator.mediaSession;
    }
  }

  private async initWakeLock() {
    // Prevent screen from sleeping during playback
    if ('wakeLock' in navigator) {
      try {
        const wakeLock = await (navigator as any).wakeLock.request('screen');
        console.log('Wake Lock activated');
        
        document.addEventListener('visibilitychange', async () => {
          if (document.visibilityState === 'visible') {
            await (navigator as any).wakeLock.request('screen');
          }
        });
      } catch (err) {
        console.log('Wake Lock error:', err);
      }
    }
  }

  setMetadata(track: any) {
    if (this.mediaSession) {
      this.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: track.album || 'VIKI-Music',
        artwork: [
          { src: track.artwork, sizes: '96x96', type: 'image/png' },
          { src: track.artwork, sizes: '128x128', type: 'image/png' },
          { src: track.artwork, sizes: '192x192', type: 'image/png' },
          { src: track.artwork, sizes: '256x256', type: 'image/png' },
          { src: track.artwork, sizes: '384x384', type: 'image/png' },
          { src: track.artwork, sizes: '512x512', type: 'image/png' },
        ],
      });
    }
  }

  setActionHandlers(handlers: any) {
    if (this.mediaSession) {
      this.mediaSession.setActionHandler('play', handlers.play);
      this.mediaSession.setActionHandler('pause', handlers.pause);
      this.mediaSession.setActionHandler('previoustrack', handlers.previous);
      this.mediaSession.setActionHandler('nexttrack', handlers.next);
      this.mediaSession.setActionHandler('seekbackward', handlers.seekBackward);
      this.mediaSession.setActionHandler('seekforward', handlers.seekForward);
    }
  }

  play(url: string) {
    if (this.audio) {
      this.audio.src = url;
      return this.audio.play();
    }
  }

  pause() {
    this.audio?.pause();
  }

  getAudio() {
    return this.audio;
  }
}

export const backgroundPlayer = new BackgroundPlayer();