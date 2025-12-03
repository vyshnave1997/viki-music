// components/ProfileSection.tsx
'use client';

import React from 'react';
import { Modal, Drawer, List, Space, Avatar, Typography, Button } from 'antd';
import type { Session } from 'next-auth';
import {
  UserOutlined,
  UnorderedListOutlined,
  SoundOutlined,
  LogoutOutlined
} from '@ant-design/icons';

const { Text, Title } = Typography;

interface ProfileSectionProps {
  session: Session | null;
  profileModalVisible: boolean;
  profileDrawerVisible: boolean;
  onProfileModalClose: () => void;
  onProfileDrawerClose: () => void;
  onProfileMenuClick: (key: string) => void;
}

const ProfileSection: React.FC<ProfileSectionProps> = ({
  session,
  profileModalVisible,
  profileDrawerVisible,
  onProfileModalClose,
  onProfileDrawerClose,
  onProfileMenuClick
}) => {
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

  return (
    <>
      {/* Profile Modal */}
      <Modal
        open={profileModalVisible}
        onCancel={onProfileModalClose}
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
          <Space orientation="vertical" size={4} style={{ width: '100%' }}>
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
                transition: 'all 0.3s',
                border: 'none'
              }}
              onClick={() => onProfileMenuClick(item.key)}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f5f5f5';
                const textElement = e.currentTarget.querySelector('.menu-item-text') as HTMLElement;
                if (textElement && !item.danger) {
                  textElement.style.color = '#000';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                const textElement = e.currentTarget.querySelector('.menu-item-text') as HTMLElement;
                if (textElement && !item.danger) {
                  textElement.style.color = 'inherit';
                }
              }}
            >
              <Space size="small">
                <span style={{ fontSize: '14px', color: item.danger ? '#ff4d4f' : '#1890ff' }}>
                  {item.icon}
                </span>
                <Text className="menu-item-text" style={{ color: item.danger ? '#ff4d4f' : 'inherit', fontSize: '12px' }}>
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
        onClose={onProfileDrawerClose}
        open={profileDrawerVisible}
        width={400}
      >
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Avatar src={session?.user?.image} size={80} style={{ marginBottom: '16px' }} />
            <Title level={4} style={{ marginBottom: '4px' }}>{session?.user?.name}</Title>
            <Text type="secondary">{session?.user?.email}</Text>
          </div>

          <div>
            <Text strong>Account Details</Text>
            <div style={{ marginTop: '12px', padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
              <Space orientation="vertical" style={{ width: '100%' }}>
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
            onClick={onProfileDrawerClose}
          >
            Close
          </Button>
        </Space>
      </Drawer>
    </>
  );
};

export default ProfileSection;