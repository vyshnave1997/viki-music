// ============================================
// app/player/playlists/page.tsx - Playlists Management Page
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { 
  Layout, 
  Menu, 
  Input, 
  Avatar, 
  Typography, 
  Space, 
  Spin,
  Empty,
  Button,
  Drawer,
  Modal,
  List,
  Card,
  message,
  Popconfirm,
  Form
} from 'antd';
import {
  FireOutlined,
  HeartOutlined,
  ClockCircleOutlined,
  CustomerServiceOutlined,
  AudioOutlined,
  CloudUploadOutlined,
  MenuOutlined,
  SoundOutlined,
  UserOutlined,
  UnorderedListOutlined,
  SettingOutlined,
  LogoutOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  PlayCircleOutlined,
  FolderOutlined
} from '@ant-design/icons';
import Player from '@/components/Player';
import { useAudio } from '@/context/AudioContext';

const { Sider, Content, Header } = Layout;
const { Title, Text } = Typography;

interface Playlist {
  _id: string;
  name: string;
  userId: string;
  tracks: any[];
  createdAt: string;
  updatedAt: string;
}

export default function PlaylistsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { play } = useAudio();

  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileDrawerVisible, setProfileDrawerVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [playlistDetailsVisible, setPlaylistDetailsVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      loadPlaylists();
    }
  }, [session]);

  const loadPlaylists = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/playlists');
      const data = await res.json();
      setPlaylists(data);
    } catch (error) {
      console.error('Error loading playlists:', error);
      message.error('Failed to load playlists');
    }
    setLoading(false);
  };

  const handleCreatePlaylist = async (values: { name: string }) => {
    try {
      const res = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: values.name })
      });

      if (res.ok) {
        message.success('Playlist created successfully');
        setCreateModalVisible(false);
        form.resetFields();
        loadPlaylists();
      } else {
        message.error('Failed to create playlist');
      }
    } catch (error) {
      console.error('Error creating playlist:', error);
      message.error('Failed to create playlist');
    }
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    try {
      const res = await fetch(`/api/playlists/${playlistId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        message.success('Playlist deleted successfully');
        loadPlaylists();
        if (selectedPlaylist?._id === playlistId) {
          setPlaylistDetailsVisible(false);
          setSelectedPlaylist(null);
        }
      } else {
        message.error('Failed to delete playlist');
      }
    } catch (error) {
      console.error('Error deleting playlist:', error);
      message.error('Failed to delete playlist');
    }
  };

  const handleRemoveTrack = async (trackId: string) => {
    if (!selectedPlaylist) return;

    try {
      const res = await fetch(`/api/playlists/${selectedPlaylist._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          track: { id: trackId },
          action: 'remove'
        })
      });

      if (res.ok) {
        message.success('Track removed from playlist');
        const updatedPlaylist = await res.json();
        setSelectedPlaylist(updatedPlaylist);
        loadPlaylists();
      } else {
        message.error('Failed to remove track');
      }
    } catch (error) {
      console.error('Error removing track:', error);
      message.error('Failed to remove track');
    }
  };

  const handlePlayPlaylist = (playlist: Playlist) => {
    if (playlist.tracks.length > 0) {
      play(playlist.tracks[0], playlist.tracks);
      message.success(`Playing ${playlist.name}`);
    } else {
      message.info('This playlist is empty');
    }
  };

  const handleProfileMenuClick = (key: string) => {
    setProfileModalVisible(false);
    setDrawerVisible(false);
    
    switch(key) {
      case 'profile':
        setProfileDrawerVisible(true);
        break;
      case 'playlists':
        // Already on playlists page
        break;
      case 'uploads':
        router.push('/player/my-uploads');
        break;
      case 'signout':
        handleSignOut();
        break;
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
      });
      window.location.href = '/';
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const profileMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile Info',
    },
    {
      key: 'playlists',
      icon: <UnorderedListOutlined />,
      label: 'My Playlists',
    },
    {
      key: 'uploads',
      icon: <SoundOutlined />,
      label: 'My Uploads',
    },
    {
      key: 'signout',
      icon: <LogoutOutlined />,
      label: 'Sign Out',
      danger: true,
    },
  ];

  const menuItems = [
    {
      key: 'discover',
      icon: <FireOutlined />,
      label: 'Discover',
      onClick: () => {
        router.push('/player?tab=discover');
        setDrawerVisible(false);
      }
    },
    {
      key: 'liked',
      icon: <HeartOutlined />,
      label: 'Liked Songs',
      onClick: () => {
        router.push('/player?tab=liked');
        setDrawerVisible(false);
      }
    },
    {
      key: 'recent',
      icon: <ClockCircleOutlined />,
      label: 'Recently Played',
      onClick: () => {
        router.push('/player?tab=recent');
        setDrawerVisible(false);
      }
    },
    {
      key: 'radio',
      icon: <CustomerServiceOutlined />,
      label: 'Radio Stations',
      onClick: () => {
        router.push('/player?tab=radio');
        setDrawerVisible(false);
      }
    },
    {
      key: 'podcasts',
      icon: <AudioOutlined />,
      label: 'Podcasts',
      onClick: () => {
        router.push('/player?tab=podcasts');
        setDrawerVisible(false);
      }
    },
    {
      key: 'playlists',
      icon: <UnorderedListOutlined />,
      label: 'My Playlists',
      onClick: () => {
        setDrawerVisible(false);
      }
    },
    {
      key: 'my-uploads',
      icon: <SoundOutlined />,
      label: 'My Uploads',
      onClick: () => {
        router.push('/player/my-uploads');
        setDrawerVisible(false);
      }
    },
    {
      key: 'upload',
      icon: <CloudUploadOutlined />,
      label: 'Upload Music',
      onClick: () => {
        router.push('/player?tab=upload');
        setDrawerVisible(false);
      }
    },
  ];

  const sidebarContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div 
        style={{ 
          padding: '16px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px',
          cursor: 'pointer'
        }}
        onClick={() => setCollapsed(!collapsed)}
      >
        <SoundOutlined style={{ fontSize: '24px', color: '#fff' }} />
        {!collapsed && (
          <Title level={4} style={{ margin: 0, color: '#fff' }}>
            VIKI Music
          </Title>
        )}
      </div>
      
      <Menu
        mode="inline"
        selectedKeys={['playlists']}
        items={menuItems}
        onClick={({ key }) => {
          const item = menuItems.find(i => i.key === key);
          if (item?.onClick) {
            item.onClick();
          }
        }}
        style={{ borderRight: 0, flex: 1 }}
      />
    </div>
  );

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Space direction="vertical" align="center">
          <Spin size="large" />
          <Text>Loading VIKI Music...</Text>
        </Space>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <Layout style={{ height: '100vh' }}>
      {/* Desktop Sidebar */}
      <Sider
        width={200}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth={60}
        trigger={null}
        style={{ 
          background: '#000',
          display: 'none'
        }}
        className="desktop-sider"
      >
        {sidebarContent}
      </Sider>

      {/* Mobile Drawer */}
      <Drawer
        placement="left"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={240}
        styles={{ 
          body: { 
            padding: 0, 
            display: 'flex', 
            flexDirection: 'column',
            background: '#000'
          } 
        }}
      >
        {sidebarContent}
      </Drawer>

      <Layout>
        <Header style={{ 
          background: '#000', 
          padding: '0 24px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          justifyContent: 'space-between'
        }}>
          <Space size="middle" style={{ flex: 1 }}>
            <Button
              icon={<MenuOutlined />}
              onClick={() => setDrawerVisible(true)}
              className="mobile-menu-btn"
              style={{ background: 'transparent', border: 'none', color: '#fff' }}
            />

            <div className="logo-header" style={{ display: 'none', alignItems: 'center', gap: '8px' }}>
              <SoundOutlined style={{ fontSize: '24px', color: '#fff' }} />
              <Title level={4} style={{ margin: 0, color: '#fff' }}>
                VIKI Music
              </Title>
            </div>
            
            <Title level={4} style={{ margin: 0, color: '#fff' }}>
              My Playlists
            </Title>
          </Space>

          <Space>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => setCreateModalVisible(true)}
            >
              Create Playlist
            </Button>

            <Avatar 
              src={session?.user?.image} 
              size={40}
              style={{ cursor: 'pointer' }}
              onClick={() => setProfileModalVisible(true)}
              className="header-profile"
            />
          </Space>
        </Header>

        <Content style={{ 
          padding: '24px', 
          overflow: 'auto',
          background: '#f0f2f5'
        }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Spin size="large" />
            </div>
          ) : playlists.length === 0 ? (
            <Empty 
              description="No playlists yet. Create your first playlist!" 
              style={{ marginTop: '40px' }}
            >
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => setCreateModalVisible(true)}
              >
                Create Playlist
              </Button>
            </Empty>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '16px'
            }}>
              {playlists.map((playlist) => (
                <Card
                  key={playlist._id}
                  hoverable
                  cover={
                    <div style={{
                      height: '200px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <FolderOutlined style={{ fontSize: '64px', color: '#fff' }} />
                    </div>
                  }
                  actions={[
                    <PlayCircleOutlined 
                      key="play" 
                      onClick={() => handlePlayPlaylist(playlist)}
                    />,
                    <EditOutlined 
                      key="edit" 
                      onClick={() => {
                        setSelectedPlaylist(playlist);
                        setPlaylistDetailsVisible(true);
                      }}
                    />,
                    <Popconfirm
                      title="Delete playlist"
                      description="Are you sure you want to delete this playlist?"
                      onConfirm={() => handleDeletePlaylist(playlist._id)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <DeleteOutlined key="delete" />
                    </Popconfirm>
                  ]}
                >
                  <Card.Meta
                    title={playlist.name}
                    description={`${playlist.tracks.length} tracks`}
                  />
                </Card>
              ))}
            </div>
          )}
        </Content>
      </Layout>

      {/* Create Playlist Modal */}
      <Modal
        title="Create New Playlist"
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          onFinish={handleCreatePlaylist}
          layout="vertical"
        >
          <Form.Item
            name="name"
            label="Playlist Name"
            rules={[{ required: true, message: 'Please enter a playlist name' }]}
          >
            <Input placeholder="My Awesome Playlist" />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => {
                setCreateModalVisible(false);
                form.resetFields();
              }}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                Create
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Playlist Details Drawer */}
      <Drawer
        title={selectedPlaylist?.name}
        placement="right"
        onClose={() => {
          setPlaylistDetailsVisible(false);
          setSelectedPlaylist(null);
        }}
        open={playlistDetailsVisible}
        width={400}
      >
        {selectedPlaylist && (
          <>
            <Space direction="vertical" style={{ width: '100%', marginBottom: '16px' }}>
              <Text strong>Playlist Information</Text>
              <Text type="secondary">Created: {new Date(selectedPlaylist.createdAt).toLocaleDateString()}</Text>
              <Text type="secondary">Tracks: {selectedPlaylist.tracks.length}</Text>
            </Space>

            {selectedPlaylist.tracks.length === 0 ? (
              <Empty description="No tracks in this playlist" />
            ) : (
              <List
                dataSource={selectedPlaylist.tracks}
                renderItem={(track: any, index: number) => (
                  <List.Item
                    actions={[
                      <Button
                        type="text"
                        icon={<PlayCircleOutlined />}
                        onClick={() => play(track, selectedPlaylist.tracks)}
                      />,
                      <Popconfirm
                        title="Remove track"
                        description="Remove this track from the playlist?"
                        onConfirm={() => handleRemoveTrack(track.id)}
                        okText="Yes"
                        cancelText="No"
                      >
                        <Button type="text" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        track.artwork ? (
                          <Avatar src={track.artwork} shape="square" size={48} />
                        ) : (
                          <Avatar icon={<SoundOutlined />} shape="square" size={48} />
                        )
                      }
                      title={track.title}
                      description={track.artist}
                    />
                  </List.Item>
                )}
              />
            )}
          </>
        )}
      </Drawer>

      {/* Profile Modal */}
      <Modal
        open={profileModalVisible}
        onCancel={() => setProfileModalVisible(false)}
        footer={null}
        width={220}
        closeIcon={null}
        styles={{
          body: { padding: '12px' }
        }}
        style={{
          position: 'fixed',
          right: '24px',
          top: '70px',
          left: 'auto',
          bottom: 'auto',
          margin: 0
        }}
      >
        <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
          <Space direction="vertical" size={4} style={{ width: '100%' }}>
            <Avatar src={session?.user?.image} size={40} />
            <div style={{ width: '100%' }}>
              <Text strong style={{ fontSize: '13px', display: 'block' }} ellipsis>
                {session?.user?.name}
              </Text>
              <Text type="secondary" style={{ fontSize: '11px', display: 'block' }} ellipsis>
                {session?.user?.email}
              </Text>
            </div>
          </Space>
        </div>
        
        <List
          size="small"
          dataSource={profileMenuItems}
          renderItem={(item) => (
            <List.Item
              style={{ 
                cursor: 'pointer', 
                padding: '8px 10px',
                borderRadius: '6px',
                transition: 'background 0.3s',
                border: 'none'
              }}
              onClick={() => handleProfileMenuClick(item.key)}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <Space size="small">
                <span style={{ fontSize: '14px', color: item.danger ? '#ff4d4f' : '#1890ff' }}>
                  {item.icon}
                </span>
                <Text style={{ color: item.danger ? '#ff4d4f' : 'inherit', fontSize: '12px' }}>
                  {item.label}
                </Text>
              </Space>
            </List.Item>
          )}
        />
      </Modal>

      {/* Profile Info Drawer */}
      <Drawer
        title="Profile Information"
        placement="right"
        onClose={() => setProfileDrawerVisible(false)}
        open={profileDrawerVisible}
        width={400}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Avatar src={session?.user?.image} size={80} style={{ marginBottom: '16px' }} />
            <Title level={4} style={{ marginBottom: '4px' }}>{session?.user?.name}</Title>
            <Text type="secondary">{session?.user?.email}</Text>
          </div>

          <div>
            <Text strong>Account Details</Text>
            <div style={{ marginTop: '12px', padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text type="secondary" style={{ fontSize: '12px' }}>Name</Text>
                  <div><Text>{session?.user?.name}</Text></div>
                </div>
                <div>
                  <Text type="secondary" style={{ fontSize: '12px' }}>Email</Text>
                  <div><Text>{session?.user?.email}</Text></div>
                </div>
                <div>
                  <Text type="secondary" style={{ fontSize: '12px' }}>Member Since</Text>
                  <div><Text>January 2024</Text></div>
                </div>
              </Space>
            </div>
          </div>

          <Button 
            type="primary" 
            block 
            onClick={() => setProfileDrawerVisible(false)}
          >
            Close
          </Button>
        </Space>
      </Drawer>

      <Player />

      <style jsx global>{`
        .desktop-sider {
          display: flex !important;
          flex-direction: column;
        }

        .desktop-sider .ant-menu-inline {
          background: #000 !important;
          color: #fff !important;
        }

        .desktop-sider .ant-menu-item {
          color: #fff !important;
          margin-bottom: 8px !important;
        }

        .desktop-sider .ant-menu-item:hover {
          background: #1a1a1a !important;
          color: #fff !important;
        }

        .desktop-sider .ant-menu-item-selected {
          background: #1890ff !important;
          color: #fff !important;
        }

        .desktop-sider .ant-menu-item-icon {
          color: #fff !important;
        }

        .desktop-sider .ant-layout-sider-trigger {
          background: #1a1a1a !important;
          color: #fff !important;
        }

        .ant-drawer .ant-menu-inline {
          background: #000 !important;
          color: #fff !important;
        }

        .ant-drawer .ant-menu-item {
          color: #fff !important;
          margin-bottom: 8px !important;
        }

        .ant-drawer .ant-menu-item:hover {
          background: #1a1a1a !important;
          color: #fff !important;
        }

        .ant-drawer .ant-menu-item-selected {
          background: #1890ff !important;
          color: #fff !important;
        }

        .ant-drawer .ant-menu-item-icon {
          color: #fff !important;
        }
        
        .mobile-menu-btn {
          display: none;
        }

        .logo-header {
          display: none !important;
        }

        @media (max-width: 992px) {
          .desktop-sider {
            display: none !important;
          }
          
          .mobile-menu-btn {
            display: inline-flex !important;
          }

          .logo-header {
            display: flex !important;
          }

          .header-profile {
            margin-left: auto;
          }
        }

        .ant-layout-header {
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }

        .ant-menu-item, .ant-menu-submenu-title {
          height: 40px !important;
          line-height: 40px !important;
          margin: 4px 0 !important;
          padding: 0 16px !important;
          border-radius: 8px !important;
        }

        .ant-menu-item-icon {
          font-size: 18px;
        }
      `}</style>
    </Layout>
  );
}