// components/UploadTile.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAudio } from '@/context/AudioContext';
import { Button, Dropdown, Modal, List, Spin, message as antMessage } from 'antd';
import { 
  PlayCircleOutlined, 
  PauseCircleOutlined,
  HeartOutlined,
  HeartFilled,
  PlusOutlined,
  MoreOutlined,
  AudioOutlined,
  UnorderedListOutlined,
  AppstoreAddOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';

interface UploadTileProps {
  upload: any;
}

export default function UploadTile({ upload }: UploadTileProps) {
  const { play, addToQueue, currentTrack, isPlaying, pause } = useAudio();
  const [liked, setLiked] = useState(false);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [playlistModalVisible, setPlaylistModalVisible] = useState(false);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [addingToPlaylist, setAddingToPlaylist] = useState<string | null>(null);

  const isCurrentTrack = currentTrack?.id === upload.id;

  useEffect(() => {
    checkIfLiked();
  }, [upload.id]);

  const checkIfLiked = async () => {
    try {
      const res = await fetch('/api/liked');
      if (res.ok) {
        const likedTracks = await res.json();
        const isLiked = likedTracks.some((t: any) => t.id === upload.id);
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
        body: JSON.stringify(upload)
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

    if (!upload.id || !upload.title || !upload.artist || !upload.url) {
      antMessage.error('Invalid track data');
      return;
    }

    setAddingToPlaylist(playlistId);
    
    try {
      const trackData = {
        id: upload.id,
        title: upload.title,
        artist: upload.artist,
        artwork: upload.albumArt || '',
        url: upload.url,
        duration: upload.duration || 0,
        source: 'upload'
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
      const trackData = {
        id: upload.id,
        title: upload.title,
        artist: upload.artist,
        url: upload.url,
        artwork: upload.albumArt,
        duration: upload.duration || 0,
        source: 'upload'
      };
      play(trackData);
    }
  };

  const menuItems: MenuProps['items'] = [
    {
      key: '1',
      label: 'Play Now',
      icon: <PlayCircleOutlined />,
      onClick: () => {
        const trackData = {
          id: upload.id,
          title: upload.title,
          artist: upload.artist,
          url: upload.url,
          artwork: upload.albumArt,
          duration: upload.duration || 0,
          source: 'upload'
        };
        play(trackData);
      },
    },
    {
      key: '2',
      label: 'Add to Queue',
      icon: <PlusOutlined />,
      onClick: () => {
        const trackData = {
          id: upload.id,
          title: upload.title,
          artist: upload.artist,
          url: upload.url,
          artwork: upload.albumArt,
          duration: upload.duration || 0,
          source: 'upload'
        };
        addToQueue(trackData);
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
      <div
        style={{
          position: 'relative',
          borderRadius: '12px',
          overflow: 'hidden',
          cursor: 'pointer',
          transition: 'all 0.3s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          background: '#fff'
        }}
        className="upload-tile"
        onClick={handlePlayPause}
      >
        {/* Album Art - 70% */}
        <div style={{
          position: 'relative',
          width: '100%',
          paddingTop: '70%',
          overflow: 'hidden'
        }}>
          {upload.albumArt ? (
            <img 
              src={upload.albumArt} 
              alt={upload.title}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          ) : (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <AudioOutlined style={{ fontSize: 48, color: 'rgba(255,255,255,0.8)' }} />
            </div>
          )}

          {/* Play Button Overlay */}
          <div 
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
              transition: 'opacity 0.3s'
            }}
            className="play-overlay-tile"
          >
            <Button
              type="primary"
              shape="circle"
              size="large"
              icon={isCurrentTrack && isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handlePlayPause();
              }}
              style={{
                width: '56px',
                height: '56px',
                fontSize: '28px'
              }}
            />
          </div>

          {/* Playing Indicator */}
          {isCurrentTrack && isPlaying && (
            <div style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              background: 'rgba(24, 144, 255, 0.95)',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: '12px',
              fontSize: '11px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.4)'
            }}>
              🎵 Playing
            </div>
          )}
        </div>

        {/* Info Section - 30% */}
        <div style={{
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {/* Title and Artist */}
          <div style={{ flex: 1 }}>
            <div style={{
              fontWeight: 600,
              fontSize: '14px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginBottom: '4px',
              color: '#000'
            }}>
              {upload.title}
            </div>
            <div style={{
              fontSize: '12px',
              color: '#666',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {upload.artist}
            </div>
            {upload.album && (
              <div style={{
                fontSize: '11px',
                color: '#999',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                marginTop: '2px'
              }}>
                {upload.album}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #f0f0f0',
            paddingTop: '8px'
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
      </div>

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
            Adding: <strong>{upload.title}</strong> by {upload.artist}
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
        .upload-tile:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 16px rgba(0,0,0,0.15);
        }
        .upload-tile:hover .play-overlay-tile {
          opacity: 1 !important;
        }
      `}</style>
    </>
  );
}