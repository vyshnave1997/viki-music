// ============================================
// app/player/page.tsx - WITH PLAYLISTS OPTION
// ============================================
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Layout, 
  Menu, 
  Input, 
  Select, 
  Avatar, 
  Typography, 
  Space, 
  Spin,
  Empty,
  Button,
  Drawer,
  Modal,
  List,
  Popover
} from 'antd';
import {
  FireOutlined,
  HeartOutlined,
  ClockCircleOutlined,
  CustomerServiceOutlined,
  AudioOutlined,
  CloudUploadOutlined,
  SearchOutlined,
  MenuOutlined,
  SoundOutlined,
  UserOutlined,
  UnorderedListOutlined,
  SettingOutlined,
  LogoutOutlined,
  ThunderboltOutlined,
  AppstoreOutlined,
  GlobalOutlined
} from '@ant-design/icons';
import Player from '@/components/Player';
import TrackCard from '@/components/TrackCard';
import UploadMusic from '@/components/UploadMusic';
import FullScreenPlayer from '@/components/FullScreenPlayer';
import { useAudio } from '@/context/AudioContext';

const { Sider, Content, Header } = Layout;
const { Title, Text } = Typography;

// New: inner component that actually uses useSearchParams (must be inside Suspense)
function PlayerContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isFullScreen, currentTrack } = useAudio();

  const [activeTab, setActiveTab] = useState<'discover' | 'liked' | 'recent' | 'upload' | 'radio' | 'podcasts' | 'new-arrivals' | 'genre' | 'country'>('discover');
  const [tracks, setTracks] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('hindi');
  const [selectedGenre, setSelectedGenre] = useState('pop');
  const [selectedCountry, setSelectedCountry] = useState('us');
  const [loading, setLoading] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileDrawerVisible, setProfileDrawerVisible] = useState(false);
  const [newArrivalsPopover, setNewArrivalsPopover] = useState(false);
  const [genrePopover, setGenrePopover] = useState(false);
  const [languagePopover, setLanguagePopover] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  // useSearchParams must be used inside a Suspense boundary — it's now inside PlayerContent
  useEffect(() => {
    const tabParam = searchParams?.get('tab');
    if (tabParam && ['discover', 'liked', 'recent', 'upload', 'radio', 'podcasts'].includes(tabParam)) {
      setActiveTab(tabParam as typeof activeTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (activeTab === 'discover') {
      loadTrending();
    } else if (activeTab === 'liked') {
      loadLiked();
    } else if (activeTab === 'recent') {
      loadRecent();
    } else if (activeTab === 'radio') {
      loadRadio();
    } else if (activeTab === 'podcasts') {
      loadPodcasts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedSource, selectedLanguage]);

  const loadTrending = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tracks/trending?source=${selectedSource}&language=${selectedLanguage}`);
      const data = await res.json();
      setTracks(data);
    } catch (error) {
      console.error('Error loading trending:', error);
    }
    setLoading(false);
  };

  const loadLiked = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/liked');
      const data = await res.json();
      setTracks(data);
    } catch (error) {
      console.error('Error loading liked:', error);
    }
    setLoading(false);
  };

  const loadRecent = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/recent');
      const data = await res.json();
      setTracks(data);
    } catch (error) {
      console.error('Error loading recent:', error);
    }
    setLoading(false);
  };

  const loadRadio = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/tracks/radio');
      const data = await res.json();
      setTracks(data);
    } catch (error) {
      console.error('Error loading radio:', error);
    }
    setLoading(false);
  };

  const loadPodcasts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/tracks/podcasts?q=technology');
      const data = await res.json();
      setTracks(data);
    } catch (error) {
      console.error('Error loading podcasts:', error);
    }
    setLoading(false);
  };

  const handleSearch = async (value: string) => {
    if (!value.trim()) return;

    setLoading(true);
    try {
      if (activeTab === 'radio') {
        const res = await fetch(`/api/tracks/radio?q=${encodeURIComponent(value)}`);
        const data = await res.json();
        setTracks(data);
      } else if (activeTab === 'podcasts') {
        const res = await fetch(`/api/tracks/podcasts?q=${encodeURIComponent(value)}`);
        const data = await res.json();
        setTracks(data);
      } else {
        const res = await fetch(`/api/tracks/search?q=${encodeURIComponent(value)}&source=${selectedSource}&language=${selectedLanguage}`);
        const data = await res.json();
        setTracks(data);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
    setLoading(false);
  };

  const handleProfileMenuClick = (key: string) => {
    setProfileModalVisible(false);
    setDrawerVisible(false);
    
    switch(key) {
      case 'profile':
        setProfileDrawerVisible(true);
        break;
      case 'playlists':
        router.push('/player/playlists');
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
    },
    {
      key: 'liked',
      icon: <HeartOutlined />,
      label: 'Liked Songs',
    },
    {
      key: 'recent',
      icon: <ClockCircleOutlined />,
      label: 'Recently Played',
    },
    {
      key: 'radio',
      icon: <CustomerServiceOutlined />,
      label: 'Radio Stations',
    },
    {
      key: 'podcasts',
      icon: <AudioOutlined />,
      label: 'Podcasts',
    },
    {
      key: 'playlists',
      icon: <UnorderedListOutlined />,
      label: 'My Playlists',
      onClick: () => {
        router.push('/player/playlists');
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
        selectedKeys={[activeTab]}
        items={menuItems}
        onClick={({ key }) => {
          const item = menuItems.find(i => i.key === key);
          if (item?.onClick) {
            item.onClick();
          } else {
            setActiveTab(key as typeof activeTab);
            setDrawerVisible(false);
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

  if (isFullScreen) {
    return <FullScreenPlayer />;
  }

  const getSectionTitle = () => {
    switch (activeTab) {
      case 'discover': return 'Trending Now';
      case 'new-arrivals': return 'New Arrivals';
      case 'genre': return `${selectedGenre.charAt(0).toUpperCase() + selectedGenre.slice(1)} Music`;
      case 'country': return 'Music by Country';
      case 'liked': return 'Your Liked Songs';
      case 'recent': return 'Recently Played';
      case 'radio': return 'Radio Stations';
      case 'podcasts': return 'Podcasts';
      default: return '';
    }
  };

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
      style={{ padding: 0 }}
      bodyStyle={{ display: 'flex', flexDirection: 'column', background: '#000', padding: 0 }}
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
        <Space size="middle" style={{ flex: 1, maxWidth: '800px' }}>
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
          
          <Input.Search
            placeholder={`Search ${activeTab === 'radio' ? 'stations' : activeTab === 'podcasts' ? 'podcasts' : 'music'}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onSearch={handleSearch}
            size="large"
            enterButton={<SearchOutlined style={{ color: '#1890ff' }} />}
            style={{ flex: 1, background: '#1a1a1a', borderColor: '#333', color: '#fff', width: '180%' }}
          />
        </Space>

        <Space size="small" className="header-filters">
          <Popover
            content={
              <List
                size="small"
                style={{ width: 200 }}
                dataSource={[
                  { value: 'today', label: 'Today' },
                  { value: 'this-week', label: 'This Week' },
                  { value: 'this-month', label: 'This Month' },
                ]}
                renderItem={(item) => (
                  <List.Item
                    style={{ 
                      cursor: 'pointer',
                      padding: '8px 12px',
                      borderRadius: '6px'
                    }}
                    onClick={() => {
                      setSelectedSource(item.value);
                      setActiveTab('new-arrivals');
                      setNewArrivalsPopover(false);
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f5f5f5')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    {item.label}
                  </List.Item>
                )}
              />
            }
            title="New Arrivals"
            trigger="click"
            open={newArrivalsPopover}
            onOpenChange={setNewArrivalsPopover}
            placement="bottomLeft"
          >
            <Button 
              icon={<ThunderboltOutlined />}
              style={{ background: 'transparent', border: '1px solid #333', color: '#fff' }}
            >
              New Arrivals
            </Button>
          </Popover>

          <Popover
            content={
              <List
                size="small"
                style={{ width: 200 }}
                dataSource={[
                  { value: 'pop', label: 'Pop' },
                  { value: 'rock', label: 'Rock' },
                  { value: 'hip-hop', label: 'Hip Hop' },
                  { value: 'jazz', label: 'Jazz' },
                  { value: 'classical', label: 'Classical' },
                  { value: 'electronic', label: 'Electronic' },
                  { value: 'country', label: 'Country' },
                  { value: 'r&b', label: 'R&B' },
                ]}
                renderItem={(item) => (
                  <List.Item
                    style={{ 
                      cursor: 'pointer',
                      padding: '8px 12px',
                      borderRadius: '6px'
                    }}
                    onClick={() => {
                      setSelectedGenre(item.value);
                      setActiveTab('genre');
                      setGenrePopover(false);
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f5f5f5')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    {item.label}
                  </List.Item>
                )}
              />
            }
            title="Select Genre"
            trigger="click"
            open={genrePopover}
            onOpenChange={setGenrePopover}
            placement="bottomLeft"
          >
            <Button 
              icon={<AppstoreOutlined />}
              style={{ background: 'transparent', border: '1px solid #333', color: '#fff' }}
            >
              Genre
            </Button>
          </Popover>

          <Popover
            content={
              <List
                size="small"
                style={{ width: 200 }}
                dataSource={[
                  { value: 'hindi', label: 'Hindi' },
                  { value: 'english', label: 'English' },
                  { value: 'tamil', label: 'Tamil' },
                  { value: 'telugu', label: 'Telugu' },
                  { value: 'malayalam', label: 'Malayalam' },
                  { value: 'punjabi', label: 'Punjabi' },
                  { value: 'bengali', label: 'Bengali' },
                  { value: 'kannada', label: 'Kannada' },
                ]}
                renderItem={(item) => (
                  <List.Item
                    style={{ 
                      cursor: 'pointer',
                      padding: '8px 12px',
                      borderRadius: '6px'
                    }}
                    onClick={() => {
                      setSelectedLanguage(item.value);
                      setActiveTab('discover');
                      setLanguagePopover(false);
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f5f5f5')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    {item.label}
                  </List.Item>
                )}
              />
            }
            title="Select Language"
            trigger="click"
            open={languagePopover}
            onOpenChange={setLanguagePopover}
            placement="bottomLeft"
          >
            <Button 
              icon={<GlobalOutlined />}
              style={{ background: 'transparent', border: '1px solid #333', color: '#fff' }}
            >
              Language
            </Button>
          </Popover>

          <Popover
            content={
              <List
                size="small"
                style={{ width: 200 }}
                dataSource={[
                  { value: 'us', label: 'United States' },
                  { value: 'uk', label: 'United Kingdom' },
                  { value: 'in', label: 'India' },
                  { value: 'ca', label: 'Canada' },
                  { value: 'au', label: 'Australia' },
                  { value: 'de', label: 'Germany' },
                  { value: 'fr', label: 'France' },
                  { value: 'jp', label: 'Japan' },
                  { value: 'kr', label: 'South Korea' },
                ]}
                renderItem={(item) => (
                  <List.Item
                    style={{ 
                      cursor: 'pointer',
                      padding: '8px 12px',
                      borderRadius: '6px'
                    }}
                    onClick={() => {
                      setSelectedCountry(item.value);
                      setActiveTab('country');
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f5f5f5')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    {item.label}
                  </List.Item>
                )}
              />
            }
            title="Select Country"
            trigger="click"
            placement="bottomLeft"
          >
            <Button 
              icon={<GlobalOutlined />}
              style={{ background: 'transparent', border: '1px solid #333', color: '#fff' }}
            >
              Country
            </Button>
          </Popover>
        </Space>

        <Avatar 
          src={session?.user?.image} 
          size={40}
          style={{ cursor: 'pointer' }}
          onClick={() => setProfileModalVisible(true)}
          className="header-profile"
        />
      </Header>

      <Content style={{ 
        padding: '16px', 
        overflow: 'auto',
        background: '#f0f2f5'
      }}>
        {activeTab === 'upload' ? (
          <UploadMusic />
        ) : (
          <>
            <Title level={4} style={{ marginBottom: '16px', marginTop: 0 }}>
              {getSectionTitle()}
            </Title>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
              </div>
            ) : tracks.length === 0 ? (
              <Empty description="No tracks found" style={{ marginTop: '40px' }} />
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '12px'
              }}>
                {tracks.map((track, index) => (
                  <TrackCard key={`${track.id}-${index}`} track={track} />
                ))}
              </div>
            )}
          </>
        )}
      </Content>
    </Layout>

    {/* Profile Modal */}
    <Modal
      open={profileModalVisible}
      onCancel={() => setProfileModalVisible(false)}
      footer={null}
      width={220}
      closeIcon={null}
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
            onMouseEnter={(e) => (e.currentTarget.style.background = '#f5f5f5')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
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

        .header-filters {
          display: none !important;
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

// Top-level page: Suspense boundary wraps PlayerContent
export default function PlayerPage() {
  return (
    <Suspense fallback={
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin size="large" />
      </div>
    }>
      <PlayerContent />
    </Suspense>
  );
}