// components/DiscoverSection.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Typography, Row, Col, Card, Button, Spin } from 'antd';
import {
  ThunderboltOutlined,
  FireOutlined,
  HeartOutlined,
  RocketOutlined,
  CoffeeOutlined,
  SmileOutlined,
  CloudOutlined,
  StarOutlined,
  RightOutlined
} from '@ant-design/icons';
import MoodCard, { moodColors } from './MoodCard';
import RadioStationCard from './RadioStationCard';
import TrackCard from './TrackCard';
import UploadTile from './UploadTile';

const { Title, Text } = Typography;

interface DiscoverSectionProps {
  recentTracks?: any[];
  radioStations?: any[];
  uploadedTracks?: any[];
  onMoodClick?: (mood: string) => void;
  onTrackClick?: (track: any) => void;
  onRadioClick?: (station: any) => void;
}

const DiscoverSection: React.FC<DiscoverSectionProps> = ({
  recentTracks = [],
  radioStations = [],
  uploadedTracks = [],
  onMoodClick,
  onTrackClick,
  onRadioClick
}) => {
  const router = useRouter();
  const [showAllUploads, setShowAllUploads] = useState(false);
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [loadingArrivals, setLoadingArrivals] = useState(true);
  const [recentlyPlayed, setRecentlyPlayed] = useState<any[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [showAllNewArrivals, setShowAllNewArrivals] = useState(false);
  const [allNewArrivals, setAllNewArrivals] = useState<any[]>([]);
  const [userUploads, setUserUploads] = useState<any[]>([]);
  const [loadingUploads, setLoadingUploads] = useState(true);

  const moods = [
    { title: 'Feel Good', color: moodColors.feelGood, icon: <SmileOutlined /> },
    { title: 'Electro', color: moodColors.electro, icon: <ThunderboltOutlined /> },
    { title: 'Chill', color: moodColors.chill, icon: <CloudOutlined /> },
    { title: 'Party', color: moodColors.party, icon: <FireOutlined /> },
    { title: 'Workout', color: moodColors.workout, icon: <RocketOutlined /> },
    { title: 'Focus', color: moodColors.focus, icon: <CoffeeOutlined /> },
    { title: 'Romance', color: moodColors.romance, icon: <HeartOutlined /> },
  ];

  const mockRecentTracks = recentTracks.length > 3 ? recentTracks : [
    { id: '1', title: 'Blinding Lights', artist: 'The Weeknd', coverUrl: '', duration: '3:20' },
    { id: '2', title: 'Levitating', artist: 'Dua Lipa', coverUrl: '', duration: '3:23' },
    { id: '3', title: 'Save Your Tears', artist: 'The Weeknd', coverUrl: '', duration: '3:35' },
  ];

  const mockRadioStations = radioStations.length > 0 ? radioStations : [
    { id: '1', title: 'Sunrise Melody', artist: 'Morning Beats', artwork: '', duration: 180, source: 'new', isLive: false },
    { id: '2', title: 'Electric Dreams', artist: 'Neon Waves', artwork: '', duration: 240, source: 'new', isLive: false },
    { id: '3', title: 'Midnight Jazz', artist: 'Jazz Collective', artwork: '', duration: 200, source: 'new', isLive: false },
  ];

  const displayedUploads = showAllUploads ? userUploads : userUploads.slice(0, 6);
  const displayedNewArrivals = showAllNewArrivals ? allNewArrivals.slice(0, 12) : allNewArrivals.slice(0, 4);

  // Fetch user uploads from API
  useEffect(() => {
    const fetchUserUploads = async () => {
      try {
        setLoadingUploads(true);
        const response = await fetch('/api/upload');
        
        if (response.ok) {
          const data = await response.json();
          console.log('User Uploads:', data);
          setUserUploads(data);
        } else {
          console.log('No uploads found or error fetching');
          setUserUploads([]);
        }
      } catch (error) {
        console.error('Failed to fetch user uploads:', error);
        setUserUploads([]);
      } finally {
        setLoadingUploads(false);
      }
    };

    fetchUserUploads();

    // Refresh every 30 seconds
    const interval = setInterval(fetchUserUploads, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch new arrivals from trending API
  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        setLoadingArrivals(true);
        const response = await fetch('/api/tracks/trending?source=all');
        
        console.log('New Arrivals Response:', response.ok);
        
        if (response.ok) {
          const data = await response.json();
          console.log('New Arrivals Data:', data);
          console.log('Data length:', data?.length);
          
          if (data && data.length > 0) {
            setAllNewArrivals(data);
            setNewArrivals(data.slice(0, 4));
          } else {
            console.log('No data, using mock');
            setAllNewArrivals(mockRadioStations);
            setNewArrivals(mockRadioStations.slice(0, 4));
          }
        } else {
          console.log('Response not OK, using mock');
          setAllNewArrivals(mockRadioStations);
          setNewArrivals(mockRadioStations.slice(0, 4));
        }
      } catch (error) {
        console.error('Failed to fetch new arrivals:', error);
        setAllNewArrivals(mockRadioStations);
        setNewArrivals(mockRadioStations.slice(0, 4));
      } finally {
        setLoadingArrivals(false);
      }
    };

    fetchNewArrivals();

    // Refresh every 1 minute (60000 ms)
    const interval = setInterval(fetchNewArrivals, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fetch recently played tracks from MongoDB
  useEffect(() => {
    const fetchRecentlyPlayed = async () => {
      try {
        setLoadingRecent(true);
        const response = await fetch('/api/recents');
        if (response.ok) {
          const data = await response.json();
          setRecentlyPlayed(data.slice(0, 3));
        } else {
          setRecentlyPlayed(recentTracks.length > 0 ? recentTracks : mockRecentTracks);
        }
      } catch (error) {
        console.error('Failed to fetch recently played:', error);
        setRecentlyPlayed(recentTracks.length > 0 ? recentTracks : mockRecentTracks);
      } finally {
        setLoadingRecent(false);
      }
    };

    fetchRecentlyPlayed();

    // Refresh every 1 minute (60000 ms)
    const interval = setInterval(fetchRecentlyPlayed, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: '0', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      {/* Mood Cards Section */}
      <div style={{ marginBottom: '32px', width: '100%' }}>
        <Title level={5} style={{ marginBottom: '16px', color: '#000' }}>
          Browse by Mood
        </Title>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: '16px',
          width: '100%'
        }}>
          {moods.map((mood) => (
            <MoodCard
              key={mood.title}
              title={mood.title}
              color={mood.color}
              icon={mood.icon}
              onClick={() => onMoodClick?.(mood.title)}
            />
          ))}
        </div>
      </div>

      {/* Recent and Radio Section */}
      <Row gutter={16} style={{ marginBottom: '32px' }}>
        {/* Recent Tracks - Left Side */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FireOutlined style={{ color: '#1890ff' }} />
                <Text strong>Recently Played</Text>
              </div>
            }
            extra={
              <Button 
                type="link" 
                icon={<RightOutlined />} 
                onClick={() => router.push('/player?tab=recent')}
              >
                View All
              </Button>
            }
            style={{ borderRadius: '12px', height: '100%' }}
            styles={{ body: { padding: '12px' } }}
          >
            {loadingRecent ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin />
              </div>
            ) : (
              <Row gutter={[12, 12]}>
                {recentlyPlayed.slice(0, 3).map((track) => (
                  <Col xs={24} sm={12} md={8} key={track.id}>
                    <TrackCard track={track} />
                  </Col>
                ))}
              </Row>
            )}
          </Card>
        </Col>

        {/* New Arrivals - Right Side */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <StarOutlined style={{ color: '#1890ff' }} />
                <Text strong>New Arrivals</Text>
              </div>
            }
            extra={
              <Button 
                type="link" 
                icon={<RightOutlined />} 
                onClick={() => setShowAllNewArrivals(!showAllNewArrivals)}
              >
                {showAllNewArrivals ? 'Show Less' : 'More'}
              </Button>
            }
            style={{ borderRadius: '12px', height: '100%' }}
            styles={{ body: { padding: '12px' } }}
          >
            {loadingArrivals ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin />
              </div>
            ) : newArrivals.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Text type="secondary">No new arrivals available</Text>
              </div>
            ) : (
              <div>
                {newArrivals.map((station, idx) => (
                  <RadioStationCard key={station.id || idx} station={station} />
                ))}
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Expanded New Arrivals Section */}
      {showAllNewArrivals && (
        <Card
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <StarOutlined style={{ color: '#1890ff' }} />
              <Text strong>All New Arrivals ({displayedNewArrivals.length} tracks)</Text>
            </div>
          }
          extra={
            <Button 
              type="link" 
              onClick={() => setShowAllNewArrivals(false)}
            >
              Hide
            </Button>
          }
          style={{ borderRadius: '12px', marginBottom: '32px' }}
          styles={{ body: { padding: '12px' } }}
        >
          <Row gutter={[12, 12]}>
            {displayedNewArrivals.map((track, index) => (
              <Col xs={24} sm={12} key={track.id || index}>
                <RadioStationCard station={track} />
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {/* Uploaded Music Section - Only show if user has uploads */}
      {loadingUploads ? (
        <Card
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CloudOutlined style={{ color: '#1890ff' }} />
              <Text strong>Your Uploads</Text>
            </div>
          }
          style={{ borderRadius: '12px', marginBottom: '32px' }}
          styles={{ body: { padding: '12px' } }}
        >
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Spin />
          </div>
        </Card>
      ) : userUploads.length > 0 ? (
        <Card
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CloudOutlined style={{ color: '#1890ff' }} />
              <Text strong>Your Uploads ({userUploads.length})</Text>
            </div>
          }
          extra={
            userUploads.length > 6 && (
              <Button 
                type="link" 
                onClick={() => setShowAllUploads(!showAllUploads)}
              >
                {showAllUploads ? 'Show Less' : 'See More'}
              </Button>
            )
          }
          style={{ borderRadius: '12px', marginBottom: '32px' }}
          styles={{ body: { padding: '12px' } }}
        >
          <Row gutter={[16, 16]}>
            {displayedUploads.map((track) => (
              <Col xs={12} sm={8} md={6} lg={4} key={track.id}>
                <UploadTile upload={track} />
              </Col>
            ))}
          </Row>
        </Card>
      ) : null}

      {/* Featured Artists Section */}
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <StarOutlined style={{ color: '#1890ff' }} />
            <Text strong>Featured Artists</Text>
          </div>
        }
        style={{ borderRadius: '12px' }}
        styles={{ body: { padding: '20px' } }}
      >
        <Row gutter={16}>
          {[
            { name: 'Taylor Swift', genre: 'Pop', plays: '2.5M' },
            { name: 'Drake', genre: 'Hip Hop', plays: '3.2M' },
            { name: 'The Weeknd', genre: 'R&B', plays: '2.8M' },
            { name: 'Ariana Grande', genre: 'Pop', plays: '2.1M' },
          ].map((artist) => (
            <Col xs={12} sm={6} key={artist.name}>
              <div
                style={{
                  textAlign: 'center',
                  cursor: 'pointer',
                  padding: '16px',
                  borderRadius: '12px',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f5f5f5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  margin: '0 auto 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '24px',
                  fontWeight: 'bold'
                }}>
                  {artist.name.charAt(0)}
                </div>
                <Text strong style={{ display: 'block', fontSize: '14px' }}>
                  {artist.name}
                </Text>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  {artist.genre}
                </Text>
                <br />
                <Text type="secondary" style={{ fontSize: '11px' }}>
                  {artist.plays} plays
                </Text>
              </div>
            </Col>
          ))}
        </Row>
      </Card>
    </div>
  );
};

export default DiscoverSection;