// ============================================
// hooks/usePlaylist.ts - Helper Hook for Playlist Operations
// ============================================
import { useAudio } from '@/context/AudioContext';

interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  artwork?: string;
  duration?: number;
  source: string;
}

interface Playlist {
  _id: string;
  name: string;
  tracks: Track[];
}

export const usePlaylist = () => {
  const { play, addToQueue, setQueue } = useAudio();

  /**
   * Play an entire playlist
   * Starts with the first track and sets the rest as queue
   */
  const playPlaylist = (playlist: Playlist | Track[]) => {
    const tracks = Array.isArray(playlist) ? playlist : playlist.tracks;
    
    if (tracks.length === 0) {
      return {
        success: false,
        message: 'Playlist is empty'
      };
    }

    play(tracks[0], tracks);
    
    return {
      success: true,
      message: `Playing ${Array.isArray(playlist) ? 'tracks' : playlist.name}`
    };
  };

  /**
   * Play a specific track from a playlist
   * Sets remaining tracks as queue
   */
  const playTrackFromPlaylist = (track: Track, playlist: Track[]) => {
    play(track, playlist);
    return { success: true };
  };

  /**
   * Add entire playlist to queue
   */
  const addPlaylistToQueue = (playlist: Playlist | Track[]) => {
    const tracks = Array.isArray(playlist) ? playlist : playlist.tracks;
    
    if (tracks.length === 0) {
      return {
        success: false,
        message: 'Playlist is empty'
      };
    }

    tracks.forEach(track => addToQueue(track));
    
    return {
      success: true,
      message: `Added ${tracks.length} tracks to queue`
    };
  };

  /**
   * Shuffle and play playlist
   */
  const shufflePlaylist = (playlist: Playlist | Track[]) => {
    const tracks = Array.isArray(playlist) ? playlist : playlist.tracks;
    
    if (tracks.length === 0) {
      return {
        success: false,
        message: 'Playlist is empty'
      };
    }

    // Shuffle array
    const shuffled = [...tracks].sort(() => Math.random() - 0.5);
    
    play(shuffled[0], shuffled);
    
    return {
      success: true,
      message: `Shuffling ${Array.isArray(playlist) ? 'tracks' : playlist.name}`
    };
  };

  /**
   * Play tracks starting from a specific index
   */
  const playFromIndex = (tracks: Track[], startIndex: number) => {
    if (startIndex < 0 || startIndex >= tracks.length) {
      return {
        success: false,
        message: 'Invalid track index'
      };
    }

    // Reorder tracks to start from the selected index
    const reordered = [
      ...tracks.slice(startIndex),
      ...tracks.slice(0, startIndex)
    ];

    play(reordered[0], reordered);
    
    return { success: true };
  };

  return {
    playPlaylist,
    playTrackFromPlaylist,
    addPlaylistToQueue,
    shufflePlaylist,
    playFromIndex
  };
};
