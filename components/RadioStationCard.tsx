// components/RadioStationCard.tsx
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

interface RadioStationCardProps {
  station: any;
}

export default function RadioStationCard({ station }: RadioStationCardProps) {
  const { play, addToQueue, currentTrack, isPlaying, pause } = useAudio();
  const [liked, setLiked] = useState(false);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [playlistModalVisible, setPlaylistModalVisible] = useState(false);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [addingToPlaylist, setAddingToPlaylist] = useState<string | null>(null);

  const isCurrentTrack = currentTrack?.id === station.id;

  useEffect(() => {
    checkIfLiked();
  }, [station.id]);

  const checkIfLiked = async () => {
    try {
      const res = await fetch('/api/liked');
      if (res.ok) {
        const likedTracks = await res.json();
        const isLiked = likedTracks.some((t: any) => t.id === station.id);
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
        body: JSON.stringify(station)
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
      const res = await fetch('/api/playlists');
      
      if (!res.ok) {
        antMessage.error('Failed to load playlists');
        setPlaylists([]);
        return;
      }

      const data = await res.json();
      setPlaylists(data);
    } catch (error) {
      console.error('Error loading playlists:', error);
      antMessage.error('Failed to load playlists');
      setPlaylists([]);
    } finally {
      setLoadingPlaylists(false);
    }
  };

  const handleAddToPlaylist = async (playlistId: string) => {
    if (!playlistId || typeof playlistId !== 'string' || playlistId.length !== 24) {
      antMessage.error('Invalid playlist ID');
      return;
    }

    if (!station.id || !station.title || !station.artist || !station.url) {
      antMessage.error('Invalid track data');
      return;
    }

    setAddingToPlaylist(playlistId);
    
    try {
      const trackData = {
        id: station.id,
        title: station.title,
        artist: station.artist,
        artwork: station.artwork || '',
        url: station.url,
        duration: station.duration || 0,
        source: station.source || 'unknown'
      };

      const url = `/api/playlists/${playlistId}`;
      
      const requestBody = {
        track: trackData,
        action: 'add'
      };

      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });
      
      const responseData = await res.json();

      if (res.ok) {
        antMessage.success('Track added to playlist');
        setPlaylistModalVisible(false);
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
      console.error('Error adding to playlist:', error);
      antMessage.error('Failed to add track to playlist');
    } finally {
      setAddingToPlaylist(null);
    }
  };

  const handlePlayPause = () => {
    if (isCurrentTrack && isPlaying) {
      pause();
    } else {
      play(station);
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
      onClick: () => play(station),
    },
    {
      key: '2',
      label: 'Add to Queue',
      icon: <PlusOutlined />,
      onClick: () => {
        addToQueue(station);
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
        hoverable
        onClick={handlePlayPause}
        style={{
          borderRadius: '8px',
          cursor: 'pointer',
          marginBottom: '8px'
        }}
        styles={{ body: { padding: '10px' } }}
      >
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Artwork */}
          <div style={{ 
            position: 'relative',
            width: '60px',
            height: '60px',
            flexShrink: 0,
            borderRadius: '6px',
            overflow: 'hidden'
          }}>
            {station.artwork ? (
              <img 
                src={station.artwork} 
                alt={station.title} 
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <div style={{
                width: '100%',
                height: '100%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <RadarChartOutlined style={{ fontSize: 24, color: 'rgba(255,255,255,0.5)' }} />
              </div>
            )}
            
            {/* Play Button Overlay */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
              transition: 'opacity 0.3s'
            }}
            className="play-overlay-horizontal">
              <Button
                type="primary"
                shape="circle"
                size="small"
                icon={isCurrentTrack && isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlayPause();
                }}
              />
            </div>

            {station.isLive && (
              <Tag 
                color="red" 
                style={{ 
                  position: 'absolute', 
                  top: '4px', 
                  left: '4px',
                  fontSize: '9px',
                  padding: '0 4px',
                  lineHeight: '16px'
                }}
              >
                LIVE
              </Tag>
            )}
          </div>

          {/* Track Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ 
              fontWeight: 600,
              fontSize: '13px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginBottom: '2px'
            }}>
              {station.title || station.name}
            </div>
            <div style={{ 
              fontSize: '11px',
              color: '#666',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginBottom: '4px'
            }}>
              {station.artist || station.genre}
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px'
            }}>
              {station.source && (
                <Tag bordered={false} style={{ fontSize: '10px', padding: '0 6px', lineHeight: '18px' }}>
                  {station.source}
                </Tag>
              )}
              {station.duration > 0 && (
                <span style={{ fontSize: '10px', color: '#999' }}>
                  {formatDuration(station.duration)}
                </span>
              )}
              {isCurrentTrack && isPlaying && (
                <Tag color="blue" style={{ fontSize: '10px', padding: '0 6px', lineHeight: '18px' }}>
                  🎵 Playing
                </Tag>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ 
            display: 'flex',
            gap: '4px',
            flexShrink: 0
          }}>
            <Button
              type="text"
              size="small"
              icon={liked ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleLike();
              }}
            />

            <Dropdown menu={{ items: menuItems }} placement="bottomRight" trigger={['click']}>
              <Button
                type="text"
                size="small"
                icon={<MoreOutlined />}
                onClick={(e) => e.stopPropagation()}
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
        onCancel={() => setPlaylistModalVisible(false)}
        footer={null}
        width={450}
      >
        <div style={{ marginBottom: '16px' }}>
          <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>
            Adding: <strong>{station.title || station.name}</strong> by {station.artist || station.genre}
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

      <style jsx global>{`
        .track-card-antd:hover .play-overlay {
          opacity: 1 !important;
        }
      `}</style>
    </>
  );
}