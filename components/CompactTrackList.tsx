// components/CompactTrackList.tsx
'use client';

import React from 'react';
import { Card, Typography, Row, Col } from 'antd';
import { PlayCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface Track {
  id: string;
  title: string;
  artist: string;
  coverUrl?: string;
  duration?: string;
}

interface CompactTrackListProps {
  tracks: Track[];
  onTrackClick?: (track: Track) => void;
  maxDisplay?: number;
}

const CompactTrackList: React.FC<CompactTrackListProps> = ({ 
  tracks, 
  onTrackClick,
  maxDisplay = 3 
}) => {
  const displayedTracks = tracks.slice(0, maxDisplay);

  return (
    <Row gutter={[12, 12]}>
      {displayedTracks.map((track, index) => (
        <Col xs={24} key={track.id}>
          <Card
            hoverable
            onClick={() => onTrackClick?.(track)}
            style={{
              borderRadius: '8px',
              cursor: 'pointer',
              border: '1px solid #f0f0f0'
            }}
            styles={{ body: { padding: '12px' } }}
          >
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                {track.coverUrl ? (
                  <img 
                    src={track.coverUrl} 
                    alt={track.title}
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '6px',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '6px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '16px'
                  }}>
                    {index + 1}
                  </div>
                )}
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: '20px',
                  color: '#fff',
                  opacity: 0,
                  transition: 'opacity 0.2s',
                  pointerEvents: 'none'
                }}
                className="play-icon-overlay">
                  <PlayCircleOutlined />
                </div>
              </div>
              
              <div style={{ flex: 1, minWidth: 0 }}>
                <Text strong ellipsis style={{ display: 'block', fontSize: '14px' }}>
                  {track.title}
                </Text>
                <Text type="secondary" ellipsis style={{ display: 'block', fontSize: '12px' }}>
                  {track.artist}
                </Text>
              </div>
              
              {track.duration && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '4px',
                  flexShrink: 0 
                }}>
                  <ClockCircleOutlined style={{ fontSize: '12px', color: '#999' }} />
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {track.duration}
                  </Text>
                </div>
              )}
            </div>
          </Card>
        </Col>
      ))}

      <style jsx global>{`
        .ant-card:hover .play-icon-overlay {
          opacity: 1 !important;
        }
      `}</style>
    </Row>
  );
};

export default CompactTrackList;