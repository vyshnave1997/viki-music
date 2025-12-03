'use client';

import { useState, useRef, useEffect } from 'react';
import { Modal, List, Button, message as antMessage, Spin } from 'antd';
import { PlusOutlined, PlayCircleOutlined } from '@ant-design/icons';
import './UploadMusic.scss';

export default function UploadMusic() {
  const [uploading, setUploading] = useState(false);
  const [uploadedTracks, setUploadedTracks] = useState<any[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [extractingMetadata, setExtractingMetadata] = useState(false);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [playlistModalVisible, setPlaylistModalVisible] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<any>(null);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadUploads = async () => {
    try {
      console.log('🔍 Loading uploads...');
      const res = await fetch('/api/upload');
      console.log('📥 Response status:', res.status);
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('❌ Response not OK:', errorText);
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      console.log('✅ Uploads loaded:', data);
      setUploadedTracks(data);
    } catch (error) {
      console.error('❌ Load uploads error:', error);
    }
  };

  const loadPlaylists = async () => {
    setLoadingPlaylists(true);
    try {
      const res = await fetch('/api/playlists');
      if (res.ok) {
        const data = await res.json();
        setPlaylists(data);
      }
    } catch (error) {
      console.error('Error loading playlists:', error);
      antMessage.error('Failed to load playlists');
    } finally {
      setLoadingPlaylists(false);
    }
  };

  const handleAddToPlaylist = async (playlistId: string) => {
    if (!selectedTrack) return;

    try {
      const trackData = {
        id: selectedTrack.cloudinaryId || selectedTrack.id,
        title: selectedTrack.title,
        artist: selectedTrack.artist,
        artwork: selectedTrack.albumArt,
        url: selectedTrack.url,
        album: selectedTrack.album,
        source: 'upload'
      };

      const res = await fetch(`/api/playlists/${playlistId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track: trackData,
          action: 'add'
        })
      });

      if (res.ok) {
        antMessage.success('Track added to playlist');
        setPlaylistModalVisible(false);
        setSelectedTrack(null);
      } else {
        const error = await res.json();
        antMessage.error(error.error || 'Failed to add track');
      }
    } catch (error) {
      console.error('Error adding to playlist:', error);
      antMessage.error('Failed to add track to playlist');
    }
  };

  const openPlaylistModal = (track: any) => {
    setSelectedTrack(track);
    loadPlaylists();
    setPlaylistModalVisible(true);
  };

  useEffect(() => {
    loadUploads();
    
    // Auto-refresh every 5 seconds
    const interval = setInterval(() => {
      loadUploads();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Enhanced metadata extraction using jsmediatags
  const extractMetadataWithID3 = (file: File): Promise<{ 
    title: string; 
    artist: string; 
    album?: string; 
    albumArt?: string;
  }> => {
    return new Promise((resolve) => {
      // Try to use jsmediatags if available
      if (typeof window !== 'undefined' && (window as any).jsmediatags) {
        (window as any).jsmediatags.read(file, {
          onSuccess: (tag: any) => {
            console.log('✅ ID3 tags found:', tag.tags);
            const title = tag.tags.title || file.name.replace(/\.[^/.]+$/, '');
            const artist = tag.tags.artist || 'Unknown Artist';
            const album = tag.tags.album;
            
            // Extract album art if available
            let albumArt;
            if (tag.tags.picture) {
              const { data, format } = tag.tags.picture;
              const byteArray = new Uint8Array(data);
              const blob = new Blob([byteArray], { type: format });
              albumArt = URL.createObjectURL(blob);
            }
            
            resolve({ title, artist, album, albumArt });
          },
          onError: (error: any) => {
            console.log('⚠️ ID3 reading failed, using fallback:', error);
            fallbackMetadataExtraction(file).then(resolve);
          }
        });
      } else {
        // Fallback if jsmediatags is not loaded
        fallbackMetadataExtraction(file).then(resolve);
      }
    });
  };

  // Fallback metadata extraction
  const fallbackMetadataExtraction = (file: File): Promise<{ title: string; artist: string }> => {
    return new Promise((resolve) => {
      // Parse filename for metadata
      let fileName = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
      let title = fileName;
      let artist = 'Unknown Artist';
      
      // Try common filename patterns
      // Pattern 1: "Artist - Title"
      if (fileName.includes(' - ')) {
        const parts = fileName.split(' - ');
        if (parts.length >= 2) {
          artist = parts[0].trim();
          title = parts.slice(1).join(' - ').trim();
        }
      }
      // Pattern 2: "Artist_Title" or "Artist Title"
      else if (fileName.includes('_') || fileName.split(' ').length > 2) {
        const parts = fileName.split(/[_\s]+/);
        if (parts.length >= 2) {
          // First word might be artist
          artist = parts[0].trim();
          title = parts.slice(1).join(' ').trim();
        }
      }
      
      // Remove common prefixes/suffixes
      title = title
        .replace(/^\d+[\s.-]+/, '') // Remove track numbers like "01 - "
        .replace(/\s*\(.*?\)\s*$/, '') // Remove parentheses at end
        .replace(/\s*\[.*?\]\s*$/, '') // Remove brackets at end
        .trim();
      
      console.log('📝 Parsed from filename:', { title, artist });
      resolve({ title, artist });
    });
  };

  const handleUpload = async (file: File) => {
    console.log('📤 Starting upload for file:', file.name, 'Type:', file.type, 'Size:', file.size);
    
    if (!file.type.startsWith('audio/')) {
      alert('Please upload an audio file (MP3, WAV, FLAC, OGG)');
      return;
    }

    setExtractingMetadata(true);

    try {
      // Extract metadata from file
      console.log('🔍 Extracting metadata from file...');
      const metadata = await extractMetadataWithID3(file);
      console.log('✅ Extracted metadata:', metadata);

      setExtractingMetadata(false);
      setUploading(true);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', metadata.title);
      formData.append('artist', metadata.artist);
      if (metadata.album) {
        formData.append('album', metadata.album);
      }
      if (metadata.albumArt) {
        // Convert blob URL to blob and append
        const response = await fetch(metadata.albumArt);
        const blob = await response.blob();
        formData.append('albumArt', blob, 'album-art.jpg');
      }

      console.log('🚀 Uploading to server...');

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      console.log('📥 Upload response status:', res.status);

      if (res.ok) {
        const data = await res.json();
        console.log('✅ Upload successful:', data);
        await loadUploads();
        
        // Show success message with extracted metadata
        const message = `✅ Upload Successful!\n\n🎵 Title: ${metadata.title}\n🎤 Artist: ${metadata.artist}${metadata.album ? `\n💿 Album: ${metadata.album}` : ''}`;
        alert(message);
      } else {
        const contentType = res.headers.get('content-type');
        let errorData;
        if (contentType?.includes('application/json')) {
          errorData = await res.json();
        } else {
          errorData = { error: await res.text() };
        }
        console.error('❌ Upload error response:', errorData);
        alert(`Upload failed: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('❌ Upload error:', error);
      alert(`Upload failed: ${error instanceof Error ? error.message : 'Network error'}`);
    } finally {
      setUploading(false);
      setExtractingMetadata(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUpload(e.target.files[0]);
    }
  };

  const handleDelete = async (track: any) => {
    if (!confirm(`Delete "${track.title}"?`)) return;

    const cloudinaryId = track.cloudinaryId || track.id;
    
    if (!cloudinaryId) {
      console.error('❌ No valid ID found in track object');
      alert('Error: Cannot delete track - no ID found');
      return;
    }

    try {
      const res = await fetch('/api/upload/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cloudinaryId })
      });
      
      const responseData = await res.json();
      
      if (res.ok) {
        await loadUploads();
        alert('Track deleted successfully!');
      } else {
        alert(`Delete failed: ${responseData.message || responseData.error || 'Unknown error'}`);
      }
    } catch (error) {
      alert(`Delete failed: ${error instanceof Error ? error.message : 'Network error'}`);
    }
  };

  return (
    <div className="upload-music">
      <div className="upload-header">
        <h2>Upload Your Music</h2>
        <p>Drag and drop your audio files - metadata will be automatically extracted!</p>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', marginTop: '8px' }}>
          ⚡ Auto-refreshes every 5 seconds
        </p>
      </div>

      <div
        className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />

        {extractingMetadata ? (
          <div className="uploading">
            <div className="spinner"></div>
            <p>Reading metadata...</p>
          </div>
        ) : uploading ? (
          <div className="uploading">
            <div className="spinner"></div>
            <p>Uploading to cloud...</p>
          </div>
        ) : (
          <>
            <div className="upload-icon">☁️</div>
            <h3>Drag & Drop Audio Files</h3>
            <p>or click to browse</p>
            <span className="supported-formats">MP3, WAV, FLAC, OGG</span>
            <span className="metadata-info">✨ Metadata extracted automatically</span>
          </>
        )}
      </div>

      <div className="uploaded-tracks">
        <h3>Your Uploaded Tracks ({uploadedTracks.length})</h3>
        
        {uploadedTracks.length === 0 ? (
          <div className="empty-uploads">
            <p>No uploaded tracks yet</p>
            <span>🎵</span>
          </div>
        ) : (
          <div className="tracks-list">
            {uploadedTracks.map((track, index) => (
              <div key={track.id || index} className="uploaded-track">
                <div className="track-album-art">
                  {track.albumArt ? (
                    <>
                      <img 
                        src={track.albumArt} 
                        alt={track.title}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          if (e.currentTarget.nextElementSibling) {
                            (e.currentTarget.nextElementSibling as HTMLElement).classList.remove('hidden');
                          }
                        }}
                      />
                      <div className="default-art hidden">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                        </svg>
                      </div>
                    </>
                  ) : (
                    <div className="default-art">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                      </svg>
                    </div>
                  )}
                </div>
                <div className="track-details">
                  <h4>{track.title}</h4>
                  <p>{track.artist}</p>
                  {track.album && <span className="album-name">{track.album}</span>}
                  <span className="upload-date">
                    {new Date(track.uploadedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="track-actions">
                  <button
                    className="add-to-playlist-btn"
                    onClick={() => openPlaylistModal(track)}
                    title="Add to playlist"
                  >
                    <PlusOutlined />
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(track)}
                    title={`Delete ${track.title}`}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add to Playlist Modal */}
      <Modal
        title="Add to Playlist"
        open={playlistModalVisible}
        onCancel={() => {
          setPlaylistModalVisible(false);
          setSelectedTrack(null);
        }}
        footer={null}
        width={400}
      >
        {loadingPlaylists ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" />
          </div>
        ) : playlists.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ marginBottom: '16px' }}>No playlists yet. Create one first!</p>
            <Button 
              type="primary"
              onClick={() => {
                setPlaylistModalVisible(false);
                window.location.href = '/player/playlists';
              }}
            >
              Go to Playlists
            </Button>
          </div>
        ) : (
          <List
            dataSource={playlists}
            renderItem={(playlist: any) => (
              <List.Item
                style={{ 
                  cursor: 'pointer',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  transition: 'background 0.3s'
                }}
                onClick={() => handleAddToPlaylist(playlist._id)}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <List.Item.Meta
                  avatar={
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontSize: '18px'
                    }}>
                      📁
                    </div>
                  }
                  title={playlist.name}
                  description={`${playlist.tracks?.length || 0} tracks`}
                />
              </List.Item>
            )}
          />
        )}
      </Modal>

      <style jsx>{`
        .track-actions {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .add-to-playlist-btn {
          background: #1890ff;
          color: white;
          border: none;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 16px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
        }

        .add-to-playlist-btn:hover {
          background: #40a9ff;
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(24, 144, 255, 0.5);
        }

        .add-to-playlist-btn:active {
          transform: scale(0.95);
        }

        .delete-btn {
          background: #ff4d4f;
          color: white;
          border: none;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 16px;
          transition: all 0.3s ease;
        }

        .delete-btn:hover {
          background: #ff7875;
          transform: scale(1.1);
        }

        .delete-btn:active {
          transform: scale(0.95);
        }
      `}</style>
    </div>
  );
}