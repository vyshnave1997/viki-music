// components/MoodCard.tsx
'use client';

import React from 'react';
import { PlayCircleOutlined } from '@ant-design/icons';

// Import this in your DiscoverSection.tsx:
// import MoodCard, { moodColors } from './MoodCard';

interface MoodCardProps {
  title: string;
  color: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}

// Predefined light mood colors (updated for your moods)
export const moodColors = {
  feelGood: '#FFB8B8',   // Soft Coral Pink
  electro: '#A8E6E3',    // Light Turquoise
  chill: '#C8F4E9',      // Pale Mint
  party: '#FFCFCF',      // Light Rose
  workout: '#D4C5F9',    // Soft Lavender
  focus: '#FFE4F0',      // Pale Pink
  romance: '#FFF4B8'     // Soft Butter Yellow
};

const MoodCard: React.FC<MoodCardProps> = ({ title, color, icon, onClick }) => {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
        border: 'none',
        borderRadius: '12px',
        minHeight: '80px',
        width: '100%',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
        boxShadow: isHovered ? '0 8px 24px rgba(0,0,0,0.3)' : 'none'
      }}
    >
      <div style={{
        position: 'absolute',
        top: '8px',
        right: '8px',
        fontSize: '32px',
        opacity: 0.2,
        color: '#333'
      }}>
        {icon || <PlayCircleOutlined />}
      </div>
      <h3 style={{
        color: '#333',
        margin: 0,
        fontSize: '16px',
        fontWeight: '600',
        textAlign: 'center',
        zIndex: 1
      }}>
        {title}
      </h3>
    </div>
  );
};

export default MoodCard;