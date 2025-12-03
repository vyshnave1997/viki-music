// ============================================
// app/player/my-uploads/page.tsx
// Dedicated page for viewing and streaming uploaded music
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useAudio } from '@/context/AudioContext';
import Player from '@/components/Player';
import FullScreenPlayer from '@/components/FullScreenPlayer';
import './my-uploads.scss';

interface UploadedTrack {
  id: string;
  cloudinaryId: string;
  title: string;
  artist: string;
  album?: string;
  url: string;
  albumArt?: string;
  albumArtCloudinaryId?: string;
  uploadedAt: string;
}

export default function MyUploadsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const audioContext = useAudio();
  
  const [uploads, setUploads] = useState<UploadedTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'artist'>('recent');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  useEffect(() => {
    loadUploads();
  }, []);

  const loadUploads = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/upload');
      if (res.ok) {
        const data = await res.json();
        setUploads(data);
      } else {
        console.error('Failed to load uploads');
      }
    } catch (error) {
      console.error('Error loading uploads:', error);
    }
    setLoading(false);
  };

  const handleDelete = async (track: UploadedTrack) => {
    if (!confirm(`Delete "${track.title}"?`)) return;

    try {
      const res = await fetch('/api/upload/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cloudinaryId: track.cloudinaryId })
      });

      if (res.ok) {
        await loadUploads();
        alert('Track deleted successfully!');
      } else {
        const data = await res.json();
        alert(`Delete failed: ${data.message || data.error}`);
      }
    } catch (error) {
      alert(`Delete failed: ${error instanceof Error ? error.message : 'Network error'}`);
    }
  };

  const handlePlay = (track: UploadedTrack) => {
    console.log('🎵 Playing track:', track.title);
    
    // Play the selected track
    audioContext.play({
      id: track.id,
      title: track.title,
      artist: track.artist,
      url: track.url,
      artwork: track.albumArt || undefined, // Let audio player use its default
      source: 'uploaded'
    });

    // Add remaining tracks to queue for continuous playback
    const currentIndex = filteredUploads.findIndex(t => t.id === track.id);
    const remainingTracks = filteredUploads.slice(currentIndex + 1);
    
    remainingTracks.forEach(t => {
      audioContext.addToQueue({
        id: t.id,
        title: t.title,
        artist: t.artist,
        url: t.url,
        artwork: t.albumArt || undefined,
        source: 'uploaded'
      });
    });
    
    console.log(`✅ Playing "${track.title}" with ${remainingTracks.length} tracks in queue`);
  };

  // Filter and sort uploads
  const filteredUploads = uploads
    .filter(track => 
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'recent') {
        return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else {
        return a.artist.localeCompare(b.artist);
      }
    });

  if (status === 'loading') {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!session) return null;

  if (audioContext.isFullScreen) {
    return <FullScreenPlayer />;
  }

  return (
    <div className="my-uploads-page">
      {/* Mobile Menu Button */}
      <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? '✕' : '☰'}
      </button>

      {/* Sidebar Overlay */}
      <div 
        className={`sidebar-overlay ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen(false)}
      />

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="logo">
          <span className="logo-icon">🎵</span>
          <h2>VIKI Music</h2>
        </div>

        <nav className="nav-menu">
          <button onClick={() => router.push('/player')}>
            <span className="icon">🔥</span>
            Discover
          </button>
          <button onClick={() => router.push('/player?tab=liked')}>
            <span className="icon">❤️</span>
            Liked Songs
          </button>
          <button onClick={() => router.push('/player?tab=recent')}>
            <span className="icon">🕐</span>
            Recently Played
          </button>
          <button onClick={() => router.push('/player?tab=radio')}>
            <span className="icon">📻</span>
            Radio Stations
          </button>
          <button onClick={() => router.push('/player?tab=podcasts')}>
            <span className="icon">🎙️</span>
            Podcasts
          </button>
          <button className="active">
            <span className="icon">🎵</span>
            My Uploads
          </button>
          <button onClick={() => router.push('/player?tab=upload')}>
            <span className="icon">☁️</span>
            Upload Music
          </button>
        </nav>

        <div className="user-profile">
          <img src={session.user?.image || ''} alt="Profile" />
          <div className="user-info">
            <p className="user-name">{session.user?.name}</p>
            <p className="user-email">{session.user?.email}</p>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="content-header">
          <div className="header-top">
            <h1>My Uploads</h1>
            <button 
              className="upload-btn"
              onClick={() => router.push('/player?tab=upload')}
            >
              <span>☁️</span>
              Upload Music
            </button>
          </div>

          <div className="search-and-sort">
            <div className="search-form">
              <input
                type="text"
                placeholder="Search your uploads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <span className="search-icon">🔍</span>
            </div>

            <select 
              className="sort-select"
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="recent">Recently Uploaded</option>
              <option value="title">Title (A-Z)</option>
              <option value="artist">Artist (A-Z)</option>
            </select>
          </div>

          <div className="stats">
            <div className="stat-item">
              <span className="stat-value">{uploads.length}</span>
              <span className="stat-label">Total Tracks</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">
                {Math.round(uploads.length * 5)} MB
              </span>
              <span className="stat-label">Estimated Size</span>
            </div>
          </div>
        </header>

        <div className="content-body">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading your uploads...</p>
            </div>
          ) : filteredUploads.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🎵</span>
              <h3>
                {searchQuery ? 'No tracks found' : 'No uploads yet'}
              </h3>
              <p>
                {searchQuery 
                  ? 'Try a different search term'
                  : 'Upload your first track to get started'
                }
              </p>
              {!searchQuery && (
                <button 
                  className="upload-btn-large"
                  onClick={() => router.push('/player?tab=upload')}
                >
                  <span>☁️</span>
                  Upload Your First Track
                </button>
              )}
            </div>
          ) : (
            <div className="tracks-grid">
              {filteredUploads.map((track, index) => {
                const isCurrentTrack = audioContext.currentTrack?.id === track.id;
                const isCurrentlyPlaying = isCurrentTrack && audioContext.isPlaying;

                return (
                  <div 
                    key={track.id}
                    className={`track-card ${isCurrentTrack ? 'active' : ''}`}
                    onClick={() => handlePlay(track)}
                  >
                    {/* Album Art */}
                    <div className="track-card-art">
                      {track.albumArt ? (
                        <img 
                          src={track.albumArt} 
                          alt={track.title}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            const parent = e.currentTarget.parentElement;
                            if (parent) {
                              parent.classList.add('no-image');
                            }
                          }}
                        />
                      ) : null}
                      <div className={`default-album-art ${track.albumArt ? 'hidden' : ''}`}>
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                        </svg>
                      </div>
                      
                      {/* Play Button Overlay */}
                      <div className="play-overlay">
                        <button 
                          className="play-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isCurrentlyPlaying) {
                              audioContext.pause();
                            } else if (isCurrentTrack) {
                              audioContext.resume();
                            } else {
                              handlePlay(track);
                            }
                          }}
                        >
                          {isCurrentlyPlaying ? (
                            <span className="pause-icon">⏸️</span>
                          ) : (
                            <span className="play-icon">▶️</span>
                          )}
                        </button>
                      </div>

                      {/* Playing Animation Badge */}
                      {isCurrentlyPlaying && (
                        <div className="playing-badge">
                          <div className="playing-animation">
                            <span></span>
                            <span></span>
                            <span></span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Track Info */}
                    <div className="track-card-info">
                      <h3 className="track-card-title">{track.title}</h3>
                      <p className="track-card-artist">{track.artist}</p>
                      {track.album && (
                        <p className="track-card-album">{track.album}</p>
                      )}
                      <div className="track-card-meta">
                        <span className="upload-date">
                          📅 {new Date(track.uploadedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Delete Button */}
                    <button
                      className="delete-card-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(track);
                      }}
                      title="Delete track"
                    >
                      🗑️
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Player />
    </div>
  );
}