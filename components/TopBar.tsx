// components/TopBar.tsx
'use client';

import React from 'react';
import { Layout, Input, Button, Space, Popover, List, Avatar, Typography } from 'antd';
import type { Session } from 'next-auth';
import {
  MenuOutlined,
  SearchOutlined,
  ThunderboltOutlined,
  AppstoreOutlined,
  GlobalOutlined,
  SoundOutlined
} from '@ant-design/icons';

const { Header } = Layout;
const { Title } = Typography;

type TabType = 'discover' | 'liked' | 'recent' | 'upload' | 'radio' | 'podcasts' | 'new-arrivals' | 'genre' | 'country';

interface TopBarProps {
  session: Session | null;
  activeTab: TabType;
  searchQuery: string;
  selectedSource: string;
  selectedGenre: string;
  selectedLanguage: string;
  selectedCountry: string;
  newArrivalsPopover: boolean;
  genrePopover: boolean;
  languagePopover: boolean;
  onSearchChange: (value: string) => void;
  onSearch: (value: string) => void;
  onMenuClick: () => void;
  onProfileClick: () => void;
  onSourceChange: (value: string, tab: string) => void;
  onGenreChange: (value: string, tab: string) => void;
  onLanguageChange: (value: string, tab: string) => void;
  onCountryChange: (value: string, tab: string) => void;
  onNewArrivalsPopoverChange: (visible: boolean) => void;
  onGenrePopoverChange: (visible: boolean) => void;
  onLanguagePopoverChange: (visible: boolean) => void;
}

const TopBar: React.FC<TopBarProps> = ({
  session,
  activeTab,
  searchQuery,
  newArrivalsPopover,
  genrePopover,
  languagePopover,
  onSearchChange,
  onSearch,
  onMenuClick,
  onProfileClick,
  onSourceChange,
  onGenreChange,
  onLanguageChange,
  onCountryChange,
  onNewArrivalsPopoverChange,
  onGenrePopoverChange,
  onLanguagePopoverChange
}) => {
  const getSearchPlaceholder = () => {
    if (activeTab === 'radio') return 'Search stations...';
    if (activeTab === 'podcasts') return 'Search podcasts...';
    return 'Search music...';
  };

  return (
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
          onClick={onMenuClick}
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
          placeholder={getSearchPlaceholder()}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onSearch={onSearch}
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
                    borderRadius: '6px',
                    transition: 'all 0.3s'
                  }}
                  onClick={() => {
                    onSourceChange(item.value, 'new-arrivals');
                    onNewArrivalsPopoverChange(false);
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f5f5f5';
                    e.currentTarget.style.color = '#000';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'inherit';
                  }}
                >
                  {item.label}
                </List.Item>
              )}
            />
          }
          title="New Arrivals"
          trigger="click"
          open={newArrivalsPopover}
          onOpenChange={onNewArrivalsPopoverChange}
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
                    borderRadius: '6px',
                    transition: 'all 0.3s'
                  }}
                  onClick={() => {
                    onGenreChange(item.value, 'genre');
                    onGenrePopoverChange(false);
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f5f5f5';
                    e.currentTarget.style.color = '#000';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'inherit';
                  }}
                >
                  {item.label}
                </List.Item>
              )}
            />
          }
          title="Select Genre"
          trigger="click"
          open={genrePopover}
          onOpenChange={onGenrePopoverChange}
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
                    borderRadius: '6px',
                    transition: 'all 0.3s'
                  }}
                  onClick={() => {
                    onLanguageChange(item.value, 'discover');
                    onLanguagePopoverChange(false);
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f5f5f5';
                    e.currentTarget.style.color = '#000';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'inherit';
                  }}
                >
                  {item.label}
                </List.Item>
              )}
            />
          }
          title="Select Language"
          trigger="click"
          open={languagePopover}
          onOpenChange={onLanguagePopoverChange}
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
                    borderRadius: '6px',
                    transition: 'all 0.3s'
                  }}
                  onClick={() => {
                    onCountryChange(item.value, 'country');
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f5f5f5';
                    e.currentTarget.style.color = '#000';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'inherit';
                  }}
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
        onClick={onProfileClick}
        className="header-profile"
      />
    </Header>
  );
};

export default TopBar;