// ============================================
// app/player/playlists/[id]/page.tsx - PLAYLIST DETAIL VIEW
// ============================================
'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import {
  Layout,
  Card,
  Button,
  Table,
  Space,
  Typography,
  Spin,
  Empty,
  message,
  Dropdown,
  Tag,
  Modal,
  Avatar
} from 'antd';
import {
  ArrowLeftOutlined,
  PlayCircleOutlined,
  DeleteOutlined,
  MoreOutlined,
  SoundOutlined,
  LockOutlined,
  GlobalOutlined,
  RetweetOutlined,
  PlusOutlined,
  EditOutlined,
  PauseCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import type { MenuProps, TableColumnsType } from 'antd';
import { useAudio } from '@/context/AudioContext';
import { usePlaylist } from '@/hooks/usePlaylist';

const { Content } = Layout;
const { Title, Text } = Typography;

interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  artwork?: string;
  duration?: number;
  source: string;
  addedAt?: Date;
}

interface Playlist {
  _id: string;
  name: string;
  description?: string;
  tracks: Track[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function PlaylistDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const playlistId = params?.id as string;
  
  const { play, pause, addToQueue, currentTrack, isPlaying } = useAudio();
  const { playPlaylist, shufflePlaylist, playFromIndex } = usePlaylist();

  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingTrack, setDeletingTrack] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    } else if (status === 'authenticated' && playlistId) {
      loadPlaylist();
    }
  }, [status, playlistId, router]);

  const loadPlaylist = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/playlists/${playlistId}`);
      
      if (!res.ok) {
        throw new Error('Failed to load playlist');
      }

      const data = await res.json();
      setPlaylist(data);
    } catch (error) {
      console.error('Error loading playlist:', error);
      message.error('Failed to load playlist');
      router.push('/player/playlists');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveTrack = async (trackId: string) => {
    if (!playlist) return;

    Modal.confirm({
      title: 'Remove Track',
      content: 'Are you sure you want to remove this track from the playlist?',
      okText: 'Remove',
      okType: 'danger',
      onOk: async () => {
        try {
          setDeletingTrack(trackId);
          const res = await fetch(`/api/playlists/${playlist._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'remove',
              trackId
            })
          });

          if (!res.ok) {
            throw new Error('Failed to remove track');
          }

          message.success('Track removed from playlist');
          loadPlaylist();
        } catch (error) {
          console.error('Error removing track:', error);
          message.error('Failed to remove track');
        } finally {
          setDeletingTrack(null);
        }
      }
    });
  };

  const handlePlayTrack = (track: Track, index: number) => {
    if (!playlist) return;
    playFromIndex(playlist.tracks, index);
  };

  const handlePlayPauseTrack = (track: Track, index: number) => {
    const isCurrentTrack = currentTrack?.id === track.id;
    
    if (isCurrentTrack && isPlaying) {
      pause();
    } else {
      handlePlayTrack(track, index);
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTotalDuration = () => {
    if (!playlist) return 0;
    return playlist.tracks.reduce((total, track) => total + (track.duration || 0), 0);
  };

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTrackMenuItems = (track: Track, index: number): MenuProps['items'] => [
    {
      key: 'play',
      label: 'Play Now',
      icon: <PlayCircleOutlined />,
      onClick: () => handlePlayTrack(track, index)
    },
    {
      key: 'queue',
      label: 'Add to Queue',
      icon: <PlusOutlined />,
      onClick: () => {
        addToQueue(track);
        message.success('Added to queue');
      }
    },
    {
      type: 'divider'
    },
    {
      key: 'remove',
      label: 'Remove from Playlist',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => handleRemoveTrack(track.id)
    }
  ];

  const columns: TableColumnsType<Track> = [
    {
      title: '#',
      key: 'index',
      width: 60,
      render: (_: any, __: any, index: number) => {
        const track = playlist?.tracks[index];
        const isCurrentTrack = currentTrack?.id === track?.id;
        
        return (
          <Button
            type="text"
            icon={isCurrentTrack && isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
            onClick={() => track && handlePlayPauseTrack(track, index)}
            style={{
              color: isCurrentTrack ? '#1890ff' : undefined,
              fontWeight: isCurrentTrack ? 'bold' : undefined
            }}
          >
            {isCurrentTrack && isPlaying ? '' : index + 1}
          </Button>
        );
      }
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: Track) => {
        const isCurrentTrack = currentTrack?.id === record.id;
        return (
          <Space>
            {record.artwork ? (
              <Avatar src={record.artwork} shape="square" size={40} />
            ) : (
              <Avatar icon={<SoundOutlined />} shape="square" size={40} />
            )}
            <div>
              <div style={{ 
                fontWeight: isCurrentTrack ? 'bold' : 'normal',
                color: isCurrentTrack ? '#1890ff' : undefined
              }}>
                {title}
                {isCurrentTrack && isPlaying && (
                  <Tag color="blue" style={{ marginLeft: 8 }}>Playing</Tag>
                )}
              </div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.artist}
              </Text>
            </div>
          </Space>
        );
      }
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      width: 100,
      render: (source: string) => (
        <Tag bordered={false}>{source}</Tag>
      )
    },
    {
      title: 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      width: 100,
      render: (duration: number) => formatDuration(duration)
    },
    {
      title: 'Added',
      dataIndex: 'addedAt',
      key: 'addedAt',
      width: 120,
      render: (date: string | Date | undefined) => formatDate(date)
    },
    {
      title: '',
      key: 'actions',
      width: 50,
      render: (_: any, record: Track, index: number) => (
        <Dropdown
          menu={{ items: getTrackMenuItems(record, index) }}
          trigger={['click']}
        >
          <Button
            type="text"
            icon={<MoreOutlined />}
            loading={deletingTrack === record.id}
          />
        </Dropdown>
      )
    }
  ];

  if (status === 'loading' || loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Space direction="vertical" align="center">
          <Spin size="large" />
          <Text>Loading playlist...</Text>
        </Space>
      </div>
    );
  }

  if (!session || !playlist) {
    return null;
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content style={{ padding: '24px' }}>
        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => router.push('/player/playlists')}
            type="text"
            style={{ marginBottom: '16px' }}
          >
            Back to Playlists
          </Button>

          <Card>
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '200px',
                  height: '200px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff'
                }}
              >
                <div style={{ fontSize: '80px', opacity: 0.3 }}>📁</div>
                <div style={{ fontSize: '48px', fontWeight: 'bold', marginTop: '8px' }}>
                  {playlist.tracks.length}
                </div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>
                  {playlist.tracks.length === 1 ? 'track' : 'tracks'}
                </div>
              </div>

              <div style={{ flex: 1, minWidth: '300px' }}>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <div>
                    <Space>
                      <Tag color={playlist.isPublic ? 'blue' : 'default'} icon={playlist.isPublic ? <GlobalOutlined /> : <LockOutlined />}>
                        {playlist.isPublic ? 'Public Playlist' : 'Private Playlist'}
                      </Tag>
                    </Space>
                    <Title level={2} style={{ margin: '8px 0' }}>
                      {playlist.name}
                    </Title>
                    <Text type="secondary">
                      {playlist.description || 'No description'}
                    </Text>
                  </div>

                  <Space size="small" wrap>
                    <Text type="secondary">
                      <ClockCircleOutlined /> {formatDuration(getTotalDuration())} total
                    </Text>
                    <Text type="secondary">•</Text>
                    <Text type="secondary">
                      Created {formatDate(playlist.createdAt)}
                    </Text>
                  </Space>

                  <Space wrap>
                    <Button
                      type="primary"
                      size="large"
                      icon={<PlayCircleOutlined />}
                      onClick={() => {
                        const result = playPlaylist(playlist);
                        if (result.success) {
                          message.success(result.message);
                        } else {
                          message.warning(result.message);
                        }
                      }}
                      disabled={playlist.tracks.length === 0}
                    >
                      Play All
                    </Button>

                    <Button
                      size="large"
                      icon={<RetweetOutlined />}
                      onClick={() => {
                        const result = shufflePlaylist(playlist);
                        if (result.success) {
                          message.success(result.message);
                        } else {
                          message.warning(result.message);
                        }
                      }}
                      disabled={playlist.tracks.length === 0}
                    >
                      Shuffle
                    </Button>

                    <Button
                      size="large"
                      icon={<EditOutlined />}
                      onClick={() => router.push('/player/playlists')}
                    >
                      Edit
                    </Button>
                  </Space>
                </Space>
              </div>
            </div>
          </Card>
        </div>

        {/* Tracks Table */}
        <Card title={<><SoundOutlined /> Tracks</>}>
          {playlist.tracks.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Space direction="vertical">
                  <Text>No tracks in this playlist yet</Text>
                  <Text type="secondary">Add tracks from the player to build your playlist</Text>
                </Space>
              }
            >
              <Button
                type="primary"
                icon={<ArrowLeftOutlined />}
                onClick={() => router.push('/player')}
              >
                Go to Player
              </Button>
            </Empty>
          ) : (
            <Table
              columns={columns}
              dataSource={playlist.tracks}
              rowKey="id"
              pagination={false}
              scroll={{ x: 'max-content' }}
            />
          )}
        </Card>
      </Content>
    </Layout>
  );
}