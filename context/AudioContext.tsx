// ============================================
// context/AudioContext.tsx - FIXED MONGODB SAVE
// ============================================
'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  artwork?: string;
  duration?: number;
  source: string;
}

interface AudioContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  queue: Track[];
  volume: number;
  currentTime: number;
  duration: number;
  play: (track: Track, newQueue?: Track[]) => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  setQueue: (tracks: Track[]) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  toggleFullScreen: () => void;
  isFullScreen: boolean;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState<Track[]>([]);
  const [volume, setVolumeState] = useState(0.7);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wakeLockRef = useRef<any>(null);

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = volume;

    const audio = audioRef.current;

    audio.addEventListener('loadedmetadata', () => {
      setDuration(audio.duration);
    });

    audio.addEventListener('timeupdate', () => {
      setCurrentTime(audio.currentTime);
    });

    audio.addEventListener('ended', () => {
      next();
    });

    // Media Session API for background control
    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('play', resume);
      navigator.mediaSession.setActionHandler('pause', pause);
      navigator.mediaSession.setActionHandler('nexttrack', next);
      navigator.mediaSession.setActionHandler('previoustrack', previous);
    }

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Update Media Session metadata
  useEffect(() => {
    if (currentTrack && 'mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        artwork: currentTrack.artwork ? [
          { src: currentTrack.artwork, sizes: '512x512', type: 'image/png' }
        ] : []
      });
    }
  }, [currentTrack]);

  // Wake Lock for background play
  const requestWakeLock = async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
      }
    } catch (err) {
      console.log('Wake Lock error:', err);
    }
  };

  // Save to recently played
  const saveToRecentlyPlayed = async (track: Track) => {
    try {
      const response = await fetch('/api/recents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(track)
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to save to recently played:', errorData);
        
        // Check if it's an authentication error
        if (response.status === 401) {
          console.warn('User not authenticated - cannot save recently played');
        }
      } else {
        console.log('Track saved to recently played:', track.title);
      }
    } catch (error) {
      console.error('Error saving to recently played:', error);
    }
  };

  const play = async (track: Track, newQueue?: Track[]) => {
    if (!audioRef.current) return;

    try {
      setCurrentTrack(track);
      
      // If a new queue is provided, set it (excluding the current track)
      if (newQueue && newQueue.length > 0) {
        // Filter out the current track from the queue
        const filteredQueue = newQueue.filter(t => t.id !== track.id);
        setQueue(filteredQueue);
      }
      
      audioRef.current.src = track.url;
      await audioRef.current.play();
      setIsPlaying(true);
      
      // Save to recently played (don't await - run in background)
      saveToRecentlyPlayed(track);

      requestWakeLock();
    } catch (error) {
      console.error('Play error:', error);
    }
  };

  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const resume = async () => {
    if (audioRef.current) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
        requestWakeLock();
      } catch (error) {
        console.error('Resume error:', error);
      }
    }
  };

  const next = () => {
    if (queue.length > 0) {
      const nextTrack = queue[0];
      setQueue(prev => prev.slice(1));
      play(nextTrack);
    }
  };

  const previous = () => {
    if (audioRef.current) {
      if (currentTime > 3) {
        audioRef.current.currentTime = 0;
      }
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const setVolumeHandler = (vol: number) => {
    setVolumeState(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  const setQueueHandler = (tracks: Track[]) => {
    setQueue(tracks);
  };

  const addToQueue = (track: Track) => {
    setQueue(prev => [...prev, track]);
  };

  const removeFromQueue = (index: number) => {
    setQueue(prev => prev.filter((_, i) => i !== index));
  };

  const clearQueue = () => {
    setQueue([]);
  };

  const toggleFullScreen = () => {
    setIsFullScreen(prev => !prev);
  };

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
        isPlaying,
        queue,
        volume,
        currentTime,
        duration,
        play,
        pause,
        resume,
        next,
        previous,
        seek,
        setVolume: setVolumeHandler,
        setQueue: setQueueHandler,
        addToQueue,
        removeFromQueue,
        clearQueue,
        toggleFullScreen,
        isFullScreen
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within AudioProvider');
  }
  return context;
};