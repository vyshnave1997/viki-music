// ============================================
// components/TrackCard.tsx - FIXED VERSION
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { useAudio } from '@/context/AudioContext';
import { Button, Dropdown, Card, Tag, Modal, List, Spin, message as antMessage } from 'antd';
import { 
  PlayCircleOutlined, 
  PauseCircleOutlined,
  HeartOutlined,
  HeartFilled,
  PlusOutlined,
  MoreOutlined,
  RadarChartOutlined,
  UnorderedListOutlined,
  AppstoreAddOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import './TrackCard.scss';

interface TrackCardProps {
  track: any;
}

export default function TrackCard({ track }: TrackCardProps) {
  const { play, addToQueue, currentTrack, isPlaying, pause } = useAudio();
  const [liked, setLiked] = useState(false);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [playlistModalVisible, setPlaylistModalVisible] = useState(false);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [addingToPlaylist, setAddingToPlaylist] = useState<string | null>(null);

  const isCurrentTrack = currentTrack?.id === track.id;

  useEffect(() => {
    checkIfLiked();
  }, [track.id]);

  const checkIfLiked = async () => {
    try {
      const res = await fetch('/api/liked');
      if (res.ok) {
        const likedTracks = await res.json();
        const isLiked = likedTracks.some((t: any) => t.id === track.id);
        setLiked(isLiked);
      }
    } catch (error) {
      console.error('Error checking liked status:', error);
    }
  };

  const handleLike = async () => {
    try {
      const endpoint = liked ? '/api/liked/remove' : '/api/liked';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(track)
      });
      
      if (res.ok) {
        setLiked(!liked);
        antMessage.success(liked ? 'Removed from liked songs' : 'Added to liked songs');
      }
    } catch (error) {
      console.error('Like error:', error);
      antMessage.error('Failed to update liked status');
    }
  };

  const loadPlaylists = async () => {
    setLoadingPlaylists(true);
    try {
      console.log('🔄 Loading playlists...');
      const res = await fetch('/api/playlists');
      
      if (!res.ok) {
        const errorData = await res.json();
        console.error('❌ Failed to load playlists:', errorData);
        antMessage.error('Failed to load playlists');
        setPlaylists([]);
        return;
      }

      const data = await res.json();
      console.log('✅ Loaded playlists:', data.length);
      console.log('Playlists data:', data.map((p: any) => ({
        _id: p._id,
        name: p.name,
        tracks: p.tracks?.length || 0
      })));
      
      setPlaylists(data);
    } catch (error) {
      console.error('❌ Error loading playlists:', error);
      antMessage.error('Failed to load playlists');
      setPlaylists([]);
    } finally {
      setLoadingPlaylists(false);
    }
  };

  const handleAddToPlaylist = async (playlistId: string) => {
    // Validate playlist ID
    if (!playlistId || typeof playlistId !== 'string' || playlistId.length !== 24) {
      console.error('❌ Invalid playlist ID:', playlistId);
      antMessage.error('Invalid playlist ID');
      return;
    }

    // Validate track data
    if (!track.id || !track.title || !track.artist || !track.url) {
      console.error('❌ Invalid track data:', track);
      antMessage.error('Invalid track data');
      return;
    }

    console.log('===== ADD TO PLAYLIST =====');
    console.log('1. Playlist ID:', playlistId);
    console.log('2. Track:', {
      id: track.id,
      title: track.title,
      artist: track.artist,
      url: track.url
    });

    setAddingToPlaylist(playlistId);
    
    try {
      const trackData = {
        id: track.id,
        title: track.title,
        artist: track.artist,
        artwork: track.artwork || '',
        url: track.url,
        duration: track.duration || 0,
        source: track.source || 'unknown'
      };

      const url = `/api/playlists/${playlistId}`;
      console.log('3. API URL:', url);
      
      const requestBody = {
        track: trackData,
        action: 'add'
      };
      console.log('4. Request body:', requestBody);

      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      console.log('5. Response status:', res.status);
      
      const responseData = await res.json();
      console.log('6. Response data:', responseData);

      if (res.ok) {
        antMessage.success('Track added to playlist');
        setPlaylistModalVisible(false);
        
        // Refresh playlists to show updated track count
        await loadPlaylists();
      } else {
        if (responseData.error?.includes('already exists')) {
          antMessage.info('Track already in playlist');
        } else if (responseData.error?.includes('not found')) {
          antMessage.error('Playlist not found. Please refresh and try again.');
          await loadPlaylists();
        } else if (responseData.error?.includes('Invalid playlist ID')) {
          antMessage.error('Invalid playlist ID format');
        } else {
          antMessage.error(responseData.error || 'Failed to add track');
        }
      }
    } catch (error) {
      console.error('❌ Error adding to playlist:', error);
      antMessage.error('Failed to add track to playlist');
    } finally {
      setAddingToPlaylist(null);
    }
  };

  const handlePlayPause = () => {
    if (isCurrentTrack && isPlaying) {
      pause();
    } else {
      play(track);
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const menuItems: MenuProps['items'] = [
    {
      key: '1',
      label: 'Play Now',
      icon: <PlayCircleOutlined />,
      onClick: () => play(track),
    },
    {
      key: '2',
      label: 'Add to Queue',
      icon: <PlusOutlined />,
      onClick: () => {
        addToQueue(track);
        antMessage.success('Added to queue');
      },
    },
    {
      key: '3',
      label: 'Add to Playlist',
      icon: <AppstoreAddOutlined />,
      onClick: () => {
        loadPlaylists();
        setPlaylistModalVisible(true);
      },
    },
    {
      type: 'divider',
    },
    {
      key: '4',
      label: liked ? 'Remove from Liked' : 'Add to Liked',
      icon: liked ? <HeartFilled /> : <HeartOutlined />,
      onClick: handleLike,
    },
  ];

  return (
    <>
      <Card
        className={`track-card-antd ${isCurrentTrack ? 'active' : ''}`}
        bordered={false}
        cover={
          <div className="artwork-container" onClick={handlePlayPause}>
            {track.artwork ? (
              <img src={track.artwork} alt={track.title} className="artwork-image" />
            ) : (
              <div className="artwork-placeholder">
                <RadarChartOutlined style={{ fontSize: 80, color: 'rgba(255,255,255,0.1)' }} />
              </div>
            )}
            
            <div className="play-overlay">
              <Button
                type="primary"
                shape="circle"
                size="large"
                icon={isCurrentTrack && isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlayPause();
                }}
                className="play-overlay-button"
              />
            </div>

            {track.isLive && (
              <Tag color="red" className="live-badge">
                <RadarChartOutlined /> LIVE
              </Tag>
            )}

            {isCurrentTrack && isPlaying && (
              <Tag color="blue" className="playing-badge">
                🎵 Now Playing
              </Tag>
            )}
          </div>
        }
      >
        <div className="track-info">
          <h3 className="track-title" title={track.title}>{track.title}</h3>
          <p className="track-artist" title={track.artist}>{track.artist}</p>
          
          <div className="track-meta">
            <Tag bordered={false} className="source-badge">
              {track.source}
            </Tag>
            {track.duration > 0 && (
              <span className="duration">{formatDuration(track.duration)}</span>
            )}
          </div>

          <div className="track-actions">
            <Button
              type="text"
              icon={liked ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
              onClick={handleLike}
              className={`action-btn ${liked ? 'liked' : ''}`}
              title={liked ? 'Remove from liked' : 'Add to liked'}
            />
            
            <Button
              type="text"
              icon={<AppstoreAddOutlined />}
              onClick={() => {
                loadPlaylists();
                setPlaylistModalVisible(true);
              }}
              className="action-btn-icon"
              title="Add to playlist"
            />

            <Button
              type="text"
              icon={<PlusOutlined />}
              onClick={() => {
                addToQueue(track);
                antMessage.success('Added to queue');
              }}
              className="action-btn-icon"
              title="Add to queue"
            />

            <Dropdown menu={{ items: menuItems }} placement="bottomRight">
              <Button
                type="text"
                icon={<MoreOutlined />}
                className="action-btn-icon"
              />
            </Dropdown>
          </div>
        </div>
      </Card>

      {/* Add to Playlist Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UnorderedListOutlined />
            <span>Add to Playlist</span>
          </div>
        }
        open={playlistModalVisible}
        onCancel={() => {
          setPlaylistModalVisible(false);
        }}
        footer={null}
        width={450}
      >
        <div style={{ marginBottom: '16px' }}>
          <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>
            Adding: <strong>{track.title}</strong> by {track.artist}
          </p>
        </div>

        {loadingPlaylists ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" />
            <p style={{ marginTop: '16px', color: '#666' }}>Loading playlists...</p>
          </div>
        ) : playlists.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
            <p style={{ marginBottom: '16px', fontSize: '15px' }}>No playlists yet</p>
            <p style={{ marginBottom: '24px', color: '#666', fontSize: '13px' }}>
              Create your first playlist to organize your music!
            </p>
            <Button 
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setPlaylistModalVisible(false);
                window.location.href = '/player/playlists';
              }}
            >
              Create Playlist
            </Button>
          </div>
        ) : (
          <>
            <List
              dataSource={playlists}
              renderItem={(playlist: any) => (
                <List.Item
                  key={playlist._id}
                  style={{ 
                    cursor: 'pointer',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    transition: 'all 0.3s',
                    border: '1px solid transparent',
                    opacity: addingToPlaylist === playlist._id ? 0.6 : 1,
                    pointerEvents: addingToPlaylist ? 'none' : 'auto'
                  }}
                  onClick={() => handleAddToPlaylist(playlist._id)}
                  onMouseEnter={(e) => {
                    if (!addingToPlaylist) {
                      e.currentTarget.style.background = '#f5f5f5';
                      e.currentTarget.style.borderColor = '#1890ff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!addingToPlaylist) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.borderColor = 'transparent';
                    }
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: '20px',
                        boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)'
                      }}>
                        📁
                      </div>
                    }
                    title={
                      <div style={{ fontSize: '14px', fontWeight: 500 }}>
                        {playlist.name}
                      </div>
                    }
                    description={
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        {playlist.tracks?.length || 0} tracks
                        {playlist.isPublic && (
                          <Tag 
                            color="blue" 
                            style={{ marginLeft: '8px', fontSize: '11px' }}
                          >
                            Public
                          </Tag>
                        )}
                      </div>
                    }
                  />
                  {addingToPlaylist === playlist._id ? (
                    <Spin size="small" />
                  ) : (
                    <Button 
                      type="text" 
                      icon={<PlusOutlined />}
                      style={{ color: '#1890ff' }}
                    />
                  )}
                </List.Item>
              )}
            />
            
            <div style={{ 
              marginTop: '16px', 
              paddingTop: '16px', 
              borderTop: '1px solid #f0f0f0',
              textAlign: 'center'
            }}>
              <Button 
                type="link"
                icon={<PlusOutlined />}
                onClick={() => {
                  setPlaylistModalVisible(false);
                  window.location.href = '/player/playlists';
                }}
              >
                Create New Playlist
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}