// components/Sidebar.tsx
'use client';

import React from 'react';
import { Layout, Menu, Typography, Drawer } from 'antd';
import {
  FireOutlined,
  HeartOutlined,
  ClockCircleOutlined,
  CustomerServiceOutlined,
  AudioOutlined,
  CloudUploadOutlined,
  SoundOutlined,
  UnorderedListOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Sider } = Layout;
const { Title } = Typography;

type TabType = 'discover' | 'liked' | 'recent' | 'upload' | 'radio' | 'podcasts' | 'new-arrivals' | 'genre' | 'country';

interface SidebarProps {
  activeTab: TabType;
  collapsed: boolean;
  drawerVisible: boolean;
  onTabChange: (tab: TabType) => void;
  onCollapseToggle: () => void;
  onDrawerClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  collapsed,
  drawerVisible,
  onTabChange,
  onCollapseToggle,
  onDrawerClose
}) => {
  const router = useRouter();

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
        onDrawerClose();
      }
    },
    {
      key: 'my-uploads',
      icon: <SoundOutlined />,
      label: 'My Uploads',
      onClick: () => {
        router.push('/player/my-uploads');
        onDrawerClose();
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
        onClick={onCollapseToggle}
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
            onTabChange(key as TabType);
            onDrawerClose();
          }
        }}
        style={{ borderRight: 0, flex: 1 }}
      />
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <Sider
        width={200}
        collapsible
        collapsed={collapsed}
        onCollapse={onCollapseToggle}
        breakpoint="lg"
        collapsedWidth={60}
        trigger={null}
        style={{ 
          background: '#000',
        }}
        className="desktop-sider"
      >
        {sidebarContent}
      </Sider>

      {/* Mobile Drawer */}
      <Drawer
        placement="left"
        onClose={onDrawerClose}
        open={drawerVisible}
        width={240}
        styles={{
          body: { 
            display: 'flex', 
            flexDirection: 'column', 
            background: '#000', 
            padding: 0 
          }
        }}
      >
        {sidebarContent}
      </Drawer>
    </>
  );
};

export default Sidebar;