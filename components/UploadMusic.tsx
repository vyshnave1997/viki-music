'use client';

import { useState, useRef, useEffect } from 'react';
import { Modal, List, Button, message as antMessage, Spin, Form, Input, Select, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import './UploadMusic.scss';

const { TextArea } = Input;
const { Option } = Select;

export default function UploadMusic() {
  const [uploading, setUploading] = useState(false);
  const [uploadedTracks, setUploadedTracks] = useState<any[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [extractingMetadata, setExtractingMetadata] = useState(false);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [playlistModalVisible, setPlaylistModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<any>(null);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [editForm] = Form.useForm();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const genres = ['Pop', 'Rock', 'Hip Hop', 'R&B', 'Electronic', 'Jazz', 'Classical', 'Country', 'Malayalam', 'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Other'];
  const moods = ['Happy', 'Sad', 'Energetic', 'Calm', 'Romantic', 'Melancholic', 'Uplifting', 'Dark', 'Peaceful', 'Party'];
  const languages = ['English', 'Malayalam', 'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Spanish', 'French', 'Other'];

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

  const openEditModal = (track: any) => {
    setSelectedTrack(track);
    editForm.setFieldsValue({
      title: track.title,
      artist: track.artist,
      album: track.album,
      genre: track.genre,
      language: track.language,
      mood: track.mood,
      year: track.year ? dayjs(track.year.toString()) : null,
      composer: track.composer,
      lyricist: track.lyricist,
      movie: track.movie,
      label: track.label,
      copyright: track.copyright,
      comment: track.comment
    });
    setEditModalVisible(true);
  };

  const handleEditSave = async () => {
    try {
      const values = await editForm.validateFields();
      
      const updatedTrack = {
        ...selectedTrack,
        ...values,
        year: values.year ? values.year.year() : null
      };

      const res = await fetch('/api/upload/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackId: selectedTrack.id || selectedTrack.cloudinaryId,
          updates: {
            title: values.title,
            artist: values.artist,
            album: values.album,
            genre: values.genre,
            language: values.language,
            mood: values.mood,
            year: values.year ? values.year.year() : null,
            composer: values.composer,
            lyricist: values.lyricist,
            movie: values.movie,
            label: values.label,
            copyright: values.copyright,
            comment: values.comment
          }
        })
      });

      if (res.ok) {
        antMessage.success('Track updated successfully!');
        setEditModalVisible(false);
        setSelectedTrack(null);
        await loadUploads();
      } else {
        const error = await res.json();
        antMessage.error(error.error || 'Failed to update track');
      }
    } catch (error) {
      console.error('Error updating track:', error);
      antMessage.error('Failed to update track');
    }
  };

  useEffect(() => {
    loadUploads();
    
    const interval = setInterval(() => {
      loadUploads();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const extractMetadataWithID3 = (file: File): Promise<{ 
    title: string; 
    artist: string; 
    album?: string; 
    albumArt?: string;
    albumArtMimeType?: string;
    albumArtType?: string;
    genre?: string;
    year?: number;
    composer?: string;
    lyricist?: string;
    language?: string;
    movie?: string;
    label?: string;
    copyright?: string;
    comment?: string;
  }> => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && (window as any).jsmediatags) {
        (window as any).jsmediatags.read(file, {
          onSuccess: (tag: any) => {
            console.log('✅ Full ID3 tags:', tag.tags);
            
            const title = tag.tags.title || file.name.replace(/\.[^/.]+$/, '');
            const artist = tag.tags.artist || 'Unknown Artist';
            const album = tag.tags.album;
            const genre = tag.tags.genre;
            const year = tag.tags.year ? parseInt(tag.tags.year) : undefined;
            const composer = tag.tags.composer;
            
            // Extract additional fields
            const lyricist = tag.tags.TEXT || tag.tags.lyricist;
            const language = tag.tags.language;
            const movie = tag.tags.TIT1 || tag.tags.grouping; // Movie/Show
            const label = tag.tags.publisher || tag.tags.TPUB;
            const copyright = tag.tags.copyright;
            const comment = tag.tags.comment?.text || tag.tags.comment;
            
            // Extract album art with full metadata
            let albumArt;
            let albumArtMimeType;
            let albumArtType;
            
            if (tag.tags.picture) {
              const { data, format, type, description } = tag.tags.picture;
              console.log('🖼️ Album art found:', { 
                format, 
                type, 
                description,
                dataSize: data.length 
              });
              
              const byteArray = new Uint8Array(data);
              // Use the MIME type from metadata (image/jpeg, image/png, etc.)
              const mimeType = format || 'image/jpeg';
              const blob = new Blob([byteArray], { type: mimeType });
              albumArt = URL.createObjectURL(blob);
              albumArtMimeType = mimeType;
              
              // Picture type: 3 = Front Cover, 4 = Back Cover, etc.
              const pictureTypes: Record<number, string> = {
                0: 'Other',
                1: 'File Icon',
                2: 'Other File Icon',
                3: 'Front Cover',
                4: 'Back Cover',
                5: 'Leaflet Page',
                6: 'Media',
                7: 'Lead Artist',
                8: 'Artist',
                9: 'Conductor',
                10: 'Band',
                11: 'Composer',
                12: 'Lyricist',
                13: 'Recording Location',
                14: 'During Recording',
                15: 'During Performance',
                16: 'Movie Screen Capture',
                17: 'Bright Colored Fish',
                18: 'Illustration',
                19: 'Band Logo',
                20: 'Publisher Logo'
              };
              
              albumArtType = pictureTypes[type] || description || 'Front Cover';
              console.log('✅ Album art type:', albumArtType);
            }
            
            resolve({ 
              title, 
              artist, 
              album, 
              albumArt,
              albumArtMimeType,
              albumArtType,
              genre,
              year,
              composer,
              lyricist,
              language,
              movie,
              label,
              copyright,
              comment
            });
          },
          onError: (error: any) => {
            console.log('⚠️ ID3 reading failed, using fallback:', error);
            fallbackMetadataExtraction(file).then(resolve);
          }
        });
      } else {
        fallbackMetadataExtraction(file).then(resolve);
      }
    });
  };

  const fallbackMetadataExtraction = (file: File): Promise<{ title: string; artist: string }> => {
    return new Promise((resolve) => {
      let fileName = file.name.replace(/\.[^/.]+$/, '');
      let title = fileName;
      let artist = 'Unknown Artist';
      
      if (fileName.includes(' - ')) {
        const parts = fileName.split(' - ');
        if (parts.length >= 2) {
          artist = parts[0].trim();
          title = parts.slice(1).join(' - ').trim();
        }
      }
      
      title = title
        .replace(/^\d+[\s.-]+/, '')
        .replace(/\s*\(.*?\)\s*$/, '')
        .replace(/\s*\[.*?\]\s*$/, '')
        .trim();
      
      console.log('📝 Parsed from filename:', { title, artist });
      resolve({ title, artist });
    });
  };

  const handleUpload = async (file: File) => {
    console.log('📤 Starting upload for file:', file.name);
    
    if (!file.type.startsWith('audio/')) {
      antMessage.error('Please upload an audio file (MP3, WAV, FLAC, OGG)');
      return;
    }

    setExtractingMetadata(true);

    try {
      console.log('🔍 Extracting metadata from file...');
      const metadata = await extractMetadataWithID3(file);
      console.log('✅ Extracted metadata:', metadata);

      setExtractingMetadata(false);
      setUploading(true);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', metadata.title);
      formData.append('artist', metadata.artist);
      if (metadata.album) formData.append('album', metadata.album);
      if (metadata.genre) formData.append('genre', metadata.genre);
      if (metadata.year) formData.append('year', metadata.year.toString());
      if (metadata.composer) formData.append('composer', metadata.composer);
      if (metadata.lyricist) formData.append('lyricist', metadata.lyricist);
      if (metadata.language) formData.append('language', metadata.language);
      if (metadata.movie) formData.append('movie', metadata.movie);
      if (metadata.label) formData.append('label', metadata.label);
      if (metadata.copyright) formData.append('copyright', metadata.copyright);
      if (metadata.comment) formData.append('comment', metadata.comment);
      
      if (metadata.albumArt) {
        const response = await fetch(metadata.albumArt);
        const blob = await response.blob();
        formData.append('albumArt', blob, 'album-art.jpg');
        
        // Add album art metadata
        if (metadata.albumArtMimeType) {
          formData.append('albumArtMimeType', metadata.albumArtMimeType);
        }
        if (metadata.albumArtType) {
          formData.append('albumArtType', metadata.albumArtType);
        }
      }

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        console.log('✅ Upload successful:', data);
        await loadUploads();
        
        // Show detailed success message
        const details = [
          `🎵 ${metadata.title}`,
          metadata.album ? `💿 ${metadata.album}` : null,
          metadata.genre ? `🎸 ${metadata.genre}` : null,
          metadata.albumArtType ? `🖼️ ${metadata.albumArtType}` : null
        ].filter(Boolean).join('\n');
        
        antMessage.success({
          content: (
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Upload Successful!</div>
              <div style={{ fontSize: '12px', whiteSpace: 'pre-line' }}>{details}</div>
            </div>
          ),
          duration: 5
        });
      } else {
        const errorData = await res.json();
        console.error('❌ Upload error:', errorData);
        antMessage.error(`Upload failed: ${errorData.error}`);
      }
    } catch (error) {
      console.error('❌ Upload error:', error);
      antMessage.error(`Upload failed: ${error instanceof Error ? error.message : 'Network error'}`);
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
      antMessage.error('Cannot delete track - no ID found');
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
        antMessage.success('Track deleted successfully!');
      } else {
        antMessage.error(`Delete failed: ${responseData.error}`);
      }
    } catch (error) {
      antMessage.error(`Delete failed: ${error instanceof Error ? error.message : 'Network error'}`);
    }
  };

  return (
    <div className="upload-music">
      <div className="upload-header">
        <h2>Upload Your Music</h2>
        <p>Drag and drop your audio files - full metadata extraction with album art!</p>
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
            <span className="metadata-info">✨ Full metadata + Album art extracted</span>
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
          <div className="tracks-grid">
            {uploadedTracks.map((track, index) => (
              <div key={track.id || index} className="track-card">
                <div className="track-cover">
                  {track.albumArt ? (
                    <img src={track.albumArt} alt={track.title} />
                  ) : (
                    <div className="default-cover">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                      </svg>
                    </div>
                  )}
                  <div className="track-overlay">
                    <Button 
                      type="primary" 
                      shape="circle" 
                      icon={<EditOutlined />}
                      onClick={() => openEditModal(track)}
                    />
                  </div>
                </div>
                
                <div className="track-info">
                  <h4 className="track-title">{track.title}</h4>
                  <p className="track-artist">{track.artist}</p>
                  
                  {track.album && (
                    <p className="track-meta">💿 {track.album}</p>
                  )}
                  
                  <div className="track-tags">
                    {track.genre && <span className="tag">{track.genre}</span>}
                    {track.language && <span className="tag">{track.language}</span>}
                    {track.year && <span className="tag">{track.year}</span>}
                    {track.mood && <span className="tag mood-tag">{track.mood}</span>}
                    {track.albumArtType && track.albumArtType !== 'Front Cover' && (
                      <span className="tag art-type-tag" title={`Album Art: ${track.albumArtType}`}>
                        🖼️ {track.albumArtType}
                      </span>
                    )}
                  </div>
                  
                  {track.movie && (
                    <p className="track-meta">🎬 {track.movie}</p>
                  )}
                  
                  {(track.composer || track.lyricist) && (
                    <div className="track-credits">
                      {track.composer && <small>♪ {track.composer}</small>}
                      {track.lyricist && <small>✍️ {track.lyricist}</small>}
                    </div>
                  )}
                </div>
                
                <div className="track-actions">
                  <Button
                    type="primary"
                    size="small"
                    icon={<PlusOutlined />}
                    onClick={() => openPlaylistModal(track)}
                  >
                    Playlist
                  </Button>
                  <Button
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={() => handleDelete(track)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        title="Edit Track Details"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          setSelectedTrack(null);
          editForm.resetFields();
        }}
        onOk={handleEditSave}
        width={600}
      >
        <Form form={editForm} layout="vertical">
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          
          <Form.Item name="artist" label="Artist" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          
          <Form.Item name="album" label="Album">
            <Input />
          </Form.Item>
          
          <Form.Item name="movie" label="Movie/Show">
            <Input />
          </Form.Item>
          
          <Form.Item name="genre" label="Genre">
            <Select allowClear>
              {genres.map(g => <Option key={g} value={g}>{g}</Option>)}
            </Select>
          </Form.Item>
          
          <Form.Item name="language" label="Language">
            <Select allowClear>
              {languages.map(l => <Option key={l} value={l}>{l}</Option>)}
            </Select>
          </Form.Item>
          
          <Form.Item name="mood" label="Mood">
            <Select allowClear>
              {moods.map(m => <Option key={m} value={m}>{m}</Option>)}
            </Select>
          </Form.Item>
          
          <Form.Item name="year" label="Year">
            <DatePicker picker="year" style={{ width: '100%' }} />
          </Form.Item>
          
          <Form.Item name="composer" label="Composer">
            <Input />
          </Form.Item>
          
          <Form.Item name="lyricist" label="Lyricist">
            <Input />
          </Form.Item>
          
          <Form.Item name="label" label="Label/Publisher">
            <Input />
          </Form.Item>
          
          <Form.Item name="copyright" label="Copyright">
            <Input />
          </Form.Item>
          
          <Form.Item name="comment" label="Comments">
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Playlist Modal */}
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
            <p>No playlists yet. Create one first!</p>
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
                style={{ cursor: 'pointer', padding: '12px', borderRadius: '8px' }}
                onClick={() => handleAddToPlaylist(playlist._id)}
              >
                <List.Item.Meta
                  avatar={<span style={{ fontSize: '24px' }}>📁</span>}
                  title={playlist.name}
                  description={`${playlist.tracks?.length || 0} tracks`}
                />
              </List.Item>
            )}
          />
        )}
      </Modal>

      <style jsx>{`
        .tracks-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .track-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          padding: 16px;
          color: white;
          transition: transform 0.3s ease;
        }

        .track-card:hover {
          transform: translateY(-4px);
        }

        .track-cover {
          position: relative;
          width: 100%;
          aspect-ratio: 1;
          border-radius: 8px;
          overflow: hidden;
          margin-bottom: 12px;
        }

        .track-cover img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .default-cover {
          width: 100%;
          height: 100%;
          background: rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .default-cover svg {
          width: 50%;
          height: 50%;
          opacity: 0.5;
        }

        .track-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s;
        }

        .track-cover:hover .track-overlay {
          opacity: 1;
        }

        .track-title {
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 4px 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .track-artist {
          font-size: 14px;
          opacity: 0.9;
          margin: 0 0 8px 0;
        }

        .track-meta {
          font-size: 12px;
          opacity: 0.8;
          margin: 4px 0;
        }

        .track-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin: 8px 0;
        }

        .tag {
          background: rgba(255,255,255,0.2);
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 11px;
        }

        .mood-tag {
          background: rgba(255,215,0,0.3);
        }

        .art-type-tag {
          background: rgba(138,43,226,0.3);
          border: 1px solid rgba(138,43,226,0.5);
        }

        .track-credits {
          font-size: 11px;
          opacity: 0.7;
          margin-top: 8px;
        }

        .track-credits small {
          display: block;
          margin: 2px 0;
        }

        .track-actions {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }
      `}</style>
    </div>
  );
}