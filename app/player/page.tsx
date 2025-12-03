// app/player/page.tsx - REFACTORED VERSION
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Layout, Typography, Space, Spin, Empty } from 'antd';
import Player from '@/components/Player';
import TrackCard from '@/components/TrackCard';
import UploadMusic from '@/components/UploadMusic';
import FullScreenPlayer from '@/components/FullScreenPlayer';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import ProfileSection from '@/components/ProfileSection';
import DiscoverSection from '@/components/DiscoverSection';
import { useAudio } from '@/context/AudioContext';

const { Content } = Layout;
const { Title, Text } = Typography;

type TabType = 'discover' | 'liked' | 'recent' | 'upload' | 'radio' | 'podcasts' | 'new-arrivals' | 'genre' | 'country';

function PlayerContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isFullScreen } = useAudio();

  const [activeTab, setActiveTab] = useState<TabType>('discover');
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

  useEffect(() => {
    const tabParam = searchParams?.get('tab');
    if (tabParam && ['discover', 'liked', 'recent', 'upload', 'radio', 'podcasts'].includes(tabParam)) {
      setActiveTab(tabParam as TabType);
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
  }, [activeTab, selectedSource, selectedLanguage]);

  const loadTrending = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tracks/trending?source=${selectedSource}&language=${selectedLanguage}`);
      if (!res.ok) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setTracks(Array.isArray(data) ? data : []);
    } catch (error) {
      setTracks([]);
    }
    setLoading(false);
  };

  const loadLiked = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/liked');
      if (!res.ok) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setTracks(Array.isArray(data) ? data : []);
    } catch (error) {
      setTracks([]);
    }
    setLoading(false);
  };

  const loadRecent = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/recent');
      if (!res.ok) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setTracks(Array.isArray(data) ? data : []);
    } catch (error) {
      setTracks([]);
    }
    setLoading(false);
  };

  const loadRadio = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/tracks/radio');
      if (!res.ok) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setTracks(Array.isArray(data) ? data : []);
    } catch (error) {
      setTracks([]);
    }
    setLoading(false);
  };

  const loadPodcasts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/tracks/podcasts?q=technology');
      if (!res.ok) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setTracks(Array.isArray(data) ? data : []);
    } catch (error) {
      setTracks([]);
    }
    setLoading(false);
  };

  const handleSearch = async (value: string) => {
    if (!value.trim()) return;

    setLoading(true);
    try {
      let url = '';
      if (activeTab === 'radio') {
        url = `/api/tracks/radio?q=${encodeURIComponent(value)}`;
      } else if (activeTab === 'podcasts') {
        url = `/api/tracks/podcasts?q=${encodeURIComponent(value)}`;
      } else {
        url = `/api/tracks/search?q=${encodeURIComponent(value)}&source=${selectedSource}&language=${selectedLanguage}`;
      }
      
      const res = await fetch(url);
      if (!res.ok) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        setTracks([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setTracks(Array.isArray(data) ? data : []);
    } catch (error) {
      setTracks([]);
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
      // Sign out error handled silently
    }
  };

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

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Space orientation="vertical" align="center">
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

  return (
    <Layout style={{ height: '100vh' }}>
      <Sidebar
        activeTab={activeTab}
        collapsed={collapsed}
        drawerVisible={drawerVisible}
        onTabChange={setActiveTab}
        onCollapseToggle={() => setCollapsed(!collapsed)}
        onDrawerClose={() => setDrawerVisible(false)}
      />

      <Layout>
        <TopBar
          session={session}
          activeTab={activeTab}
          searchQuery={searchQuery}
          selectedSource={selectedSource}
          selectedGenre={selectedGenre}
          selectedLanguage={selectedLanguage}
          selectedCountry={selectedCountry}
          newArrivalsPopover={newArrivalsPopover}
          genrePopover={genrePopover}
          languagePopover={languagePopover}
          onSearchChange={setSearchQuery}
          onSearch={handleSearch}
          onMenuClick={() => setDrawerVisible(true)}
          onProfileClick={() => setProfileModalVisible(true)}
          onSourceChange={(value, tab) => {
            setSelectedSource(value);
            setActiveTab(tab as TabType);
          }}
          onGenreChange={(value, tab) => {
            setSelectedGenre(value);
            setActiveTab(tab as TabType);
          }}
          onLanguageChange={(value, tab) => {
            setSelectedLanguage(value);
            setActiveTab(tab as TabType);
          }}
          onCountryChange={(value, tab) => {
            setSelectedCountry(value);
            setActiveTab(tab as TabType);
          }}
          onNewArrivalsPopoverChange={setNewArrivalsPopover}
          onGenrePopoverChange={setGenrePopover}
          onLanguagePopoverChange={setLanguagePopover}
        />

        <Content style={{ 
          padding: '16px', 
          overflow: 'auto',
          background: '#f0f2f5'
        }}>
          {activeTab === 'upload' ? (
            <UploadMusic />
          ) : activeTab === 'discover' ? (
            <DiscoverSection
              recentTracks={tracks}
              radioStations={[]}
              uploadedTracks={[]}
              onMoodClick={(mood) => {
                handleSearch(mood);
              }}
              onTrackClick={(track) => {
                // Handle track play
              }}
              onRadioClick={(station) => {
                // Handle radio station play
              }}
            />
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

      <ProfileSection
        session={session}
        profileModalVisible={profileModalVisible}
        profileDrawerVisible={profileDrawerVisible}
        onProfileModalClose={() => setProfileModalVisible(false)}
        onProfileDrawerClose={() => setProfileDrawerVisible(false)}
        onProfileMenuClick={handleProfileMenuClick}
      />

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