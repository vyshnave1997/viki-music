// ============================================
// app/player/playlists/page.tsx - COMPLETE PLAYLISTS PAGE
// ============================================
'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Layout,
  Card,
  Button,
  Modal,
  Form,
  Input,
  Switch,
  Space,
  Typography,
  Spin,
  Empty,
  message,
  Dropdown,
  Tag,
  Statistic,
  Row,
  Col,
  Avatar
} from 'antd';
import {
  PlusOutlined,
  ArrowLeftOutlined,
  PlayCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  EllipsisOutlined,
  SoundOutlined,
  LockOutlined,
  GlobalOutlined,
  SwapOutlined,
  FolderOpenOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { usePlaylist } from '@/hooks/usePlaylist';

const { Content } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;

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

interface PlaylistStats {
  totalPlaylists: number;
  totalTracks: number;
  publicPlaylists: number;
  privatePlaylists: number;
}

export default function PlaylistsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { playPlaylist, shufflePlaylist } = usePlaylist();

  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [stats, setStats] = useState<PlaylistStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    } else if (status === 'authenticated') {
      loadPlaylists();
      loadStats();
    }
  }, [status, router]);

  const loadPlaylists = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/playlists');
      
      if (!res.ok) {
        throw new Error('Failed to load playlists');
      }

      const data = await res.json();
      setPlaylists(data);
    } catch (error) {
      console.error('Error loading playlists:', error);
      message.error('Failed to load playlists');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await fetch('/api/playlists/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleCreatePlaylist = async (values: any) => {
    try {
      setSubmitting(true);
      const res = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to create playlist');
      }

      message.success('Playlist created successfully');
      setCreateModalVisible(false);
      form.resetFields();
      loadPlaylists();
      loadStats();
    } catch (error: any) {
      console.error('Error creating playlist:', error);
      message.error(error.message || 'Failed to create playlist');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditPlaylist = async (values: any) => {
    if (!selectedPlaylist) return;

    try {
      setSubmitting(true);
      const res = await fetch(`/api/playlists/${selectedPlaylist._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to update playlist');
      }

      message.success('Playlist updated successfully');
      setEditModalVisible(false);
      setSelectedPlaylist(null);
      editForm.resetFields();
      loadPlaylists();
    } catch (error: any) {
      console.error('Error updating playlist:', error);
      message.error(error.message || 'Failed to update playlist');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    Modal.confirm({
      title: 'Delete Playlist',
      content: 'Are you sure you want to delete this playlist? This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          const res = await fetch(`/api/playlists/${playlistId}`, {
            method: 'DELETE'
          });

          if (!res.ok) {
            throw new Error('Failed to delete playlist');
          }

          message.success('Playlist deleted successfully');
          loadPlaylists();
          loadStats();
        } catch (error) {
          console.error('Error deleting playlist:', error);
          message.error('Failed to delete playlist');
        }
      }
    });
  };

  const handlePlayPlaylist = (playlist: Playlist) => {
    const result = playPlaylist(playlist);
    if (result.success) {
      message.success(result.message);
    } else {
      message.warning(result.message);
    }
  };

  const handleShufflePlaylist = (playlist: Playlist) => {
    const result = shufflePlaylist(playlist);
    if (result.success) {
      message.success(result.message);
    } else {
      message.warning(result.message);
    }
  };

  const openEditModal = (playlist: Playlist) => {
    setSelectedPlaylist(playlist);
    editForm.setFieldsValue({
      name: playlist.name,
      description: playlist.description,
      isPublic: playlist.isPublic
    });
    setEditModalVisible(true);
  };

  const getPlaylistMenuItems = (playlist: Playlist): MenuProps['items'] => [
    {
      key: 'play',
      label: 'Play',
      icon: <PlayCircleOutlined />,
      onClick: () => handlePlayPlaylist(playlist)
    },
    {
      key: 'shuffle',
      label: 'Shuffle Play',
      icon: <SwapOutlined />,
      onClick: () => handleShufflePlaylist(playlist)
    },
    {
      type: 'divider'
    },
    {
      key: 'edit',
      label: 'Edit',
      icon: <EditOutlined />,
      onClick: () => openEditModal(playlist)
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => handleDeletePlaylist(playlist._id)
    }
  ];

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTotalDuration = (tracks: Track[]) => {
    return tracks.reduce((total, track) => total + (track.duration || 0), 0);
  };

  if (status === 'loading' || loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Space direction="vertical" align="center">
          <Spin size="large" />
          <Text>Loading playlists...</Text>
        </Space>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content style={{ padding: '24px' }}>
        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => router.push('/player')}
              type="text"
            >
              Back to Player
            </Button>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <Space align="center">
                <Avatar 
                  size={64} 
                  icon={<FolderOpenOutlined />}
                  style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                />
                <div>
                  <Title level={2} style={{ margin: 0 }}>My Playlists</Title>
                  <Text type="secondary">Organize your favorite music</Text>
                </div>
              </Space>
              
              <Button
                type="primary"
                size="large"
                icon={<PlusOutlined />}
                onClick={() => setCreateModalVisible(true)}
              >
                Create Playlist
              </Button>
            </div>
          </Space>
        </div>

        {/* Stats */}
        {stats && (
          <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
            <Col xs={12} sm={6}>
              <Card>
                <Statistic
                  title="Total Playlists"
                  value={stats.totalPlaylists}
                  prefix={<FolderOpenOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6}>
              <Card>
                <Statistic
                  title="Total Tracks"
                  value={stats.totalTracks}
                  prefix={<SoundOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6}>
              <Card>
                <Statistic
                  title="Public"
                  value={stats.publicPlaylists}
                  prefix={<GlobalOutlined />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6}>
              <Card>
                <Statistic
                  title="Private"
                  value={stats.privatePlaylists}
                  prefix={<LockOutlined />}
                  valueStyle={{ color: '#8c8c8c' }}
                />
              </Card>
            </Col>
          </Row>
        )}

        {/* Playlists Grid */}
        {playlists.length === 0 ? (
          <Card>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Space direction="vertical">
                  <Text>No playlists yet</Text>
                  <Text type="secondary">Create your first playlist to organize your music</Text>
                </Space>
              }
            >
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setCreateModalVisible(true)}
              >
                Create Your First Playlist
              </Button>
            </Empty>
          </Card>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px'
          }}>
            {playlists.map((playlist) => (
              <Card
                key={playlist._id}
                hoverable
                cover={
                  <div
                    style={{
                      height: '200px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      cursor: 'pointer'
                    }}
                    onClick={() => router.push(`/player/playlists/${playlist._id}`)}
                  >
                    <div style={{ textAlign: 'center', color: '#fff' }}>
                      <FolderOpenOutlined style={{ fontSize: '80px', opacity: 0.3 }} />
                      <div style={{ fontSize: '48px', fontWeight: 'bold', marginTop: '8px' }}>
                        {playlist.tracks.length}
                      </div>
                      <div style={{ fontSize: '14px', opacity: 0.9 }}>
                        {playlist.tracks.length === 1 ? 'track' : 'tracks'}
                      </div>
                    </div>

                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px'
                    }}>
                      <Tag color={playlist.isPublic ? 'blue' : 'default'} icon={playlist.isPublic ? <GlobalOutlined /> : <LockOutlined />}>
                        {playlist.isPublic ? 'Public' : 'Private'}
                      </Tag>
                    </div>
                  </div>
                }
                actions={[
                  <PlayCircleOutlined
                    key="play"
                    onClick={() => handlePlayPlaylist(playlist)}
                    style={{ fontSize: '18px' }}
                  />,
                  <SwapOutlined
                    key="shuffle"
                    onClick={() => handleShufflePlaylist(playlist)}
                    style={{ fontSize: '18px' }}
                  />,
                  <Dropdown
                    menu={{ items: getPlaylistMenuItems(playlist) }}
                    trigger={['click']}
                  >
                    <EllipsisOutlined key="more" style={{ fontSize: '18px' }} />
                  </Dropdown>
                ]}
              >
                <Card.Meta
                  title={
                    <div
                      onClick={() => router.push(`/player/playlists/${playlist._id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      {playlist.name}
                    </div>
                  }
                  description={
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Text type="secondary" ellipsis style={{ display: 'block' }}>
                        {playlist.description || 'No description'}
                      </Text>
                      {playlist.tracks.length > 0 && (
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          Total: {formatDuration(getTotalDuration(playlist.tracks))}
                        </Text>
                      )}
                    </Space>
                  }
                />
              </Card>
            ))}
          </div>
        )}
      </Content>

      {/* Create Playlist Modal */}
      <Modal
        title={
          <Space>
            <PlusOutlined />
            <span>Create New Playlist</span>
          </Space>
        }
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreatePlaylist}
          initialValues={{ isPublic: false }}
        >
          <Form.Item
            name="name"
            label="Playlist Name"
            rules={[
              { required: true, message: 'Please enter a playlist name' },
              { max: 100, message: 'Name must be less than 100 characters' }
            ]}
          >
            <Input placeholder="e.g., My Favorites" size="large" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description (Optional)"
            rules={[
              { max: 500, message: 'Description must be less than 500 characters' }
            ]}
          >
            <TextArea
              rows={4}
              placeholder="Add a description for your playlist..."
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="isPublic"
            label="Visibility"
            valuePropName="checked"
          >
            <Switch
              checkedChildren="Public"
              unCheckedChildren="Private"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => {
                setCreateModalVisible(false);
                form.resetFields();
              }}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                Create Playlist
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Edit Playlist Modal */}
      <Modal
        title={
          <Space>
            <EditOutlined />
            <span>Edit Playlist</span>
          </Space>
        }
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          setSelectedPlaylist(null);
          editForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditPlaylist}
        >
          <Form.Item
            name="name"
            label="Playlist Name"
            rules={[
              { required: true, message: 'Please enter a playlist name' },
              { max: 100, message: 'Name must be less than 100 characters' }
            ]}
          >
            <Input placeholder="e.g., My Favorites" size="large" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description (Optional)"
            rules={[
              { max: 500, message: 'Description must be less than 500 characters' }
            ]}
          >
            <TextArea
              rows={4}
              placeholder="Add a description for your playlist..."
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="isPublic"
            label="Visibility"
            valuePropName="checked"
          >
            <Switch
              checkedChildren="Public"
              unCheckedChildren="Private"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => {
                setEditModalVisible(false);
                setSelectedPlaylist(null);
                editForm.resetFields();
              }}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                Save Changes
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}