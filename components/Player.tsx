// ============================================
// components/Player.tsx - WITH ANT DESIGN
// ============================================
'use client';

import { useAudio } from '@/context/AudioContext';
import { Button, Slider } from 'antd';
import { 
  PlayCircleOutlined, 
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  SoundOutlined,
  FullscreenOutlined
} from '@ant-design/icons';
import { Volume2, VolumeX, Volume1 } from 'lucide-react';
import './Player.scss';

export default function Player() {
  const {
    currentTrack,
    isPlaying,
    queue,
    volume,
    currentTime,
    duration,
    pause,
    resume,
    next,
    previous,
    seek,
    setVolume,
    toggleFullScreen
  } = useAudio();

  if (!currentTrack) return null;

  const formatTime = (seconds: number) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (value: number) => {
    seek(value);
  };

  const handleVolumeChange = (value: number) => {
    setVolume(value / 100);
  };

  const VolumeIcon = () => {
    if (volume === 0) return <VolumeX className="volume-icon" />;
    if (volume < 0.5) return <Volume1 className="volume-icon" />;
    return <Volume2 className="volume-icon" />;
  };

  return (
    <div className="player-antd">
      <div className="player-container">
        {/* Desktop Layout */}
        <div className="player-desktop">
          {/* Track Info */}
          <div className="player-track">
            <div className="track-artwork-wrapper" onClick={toggleFullScreen}>
              {currentTrack.artwork ? (
                <img src={currentTrack.artwork} alt={currentTrack.title} className="track-artwork-img" />
              ) : (
                <div className="track-artwork-placeholder">
                  <SoundOutlined style={{ fontSize: 24 }} />
                </div>
              )}
            </div>
            <div className="track-details">
              <h4 className="track-title">{currentTrack.title}</h4>
              <p className="track-artist">{currentTrack.artist}</p>
            </div>
          </div>

          {/* Center Controls */}
          <div className="player-center">
            <div className="control-buttons">
              <Button
                type="text"
                icon={<StepBackwardOutlined />}
                onClick={previous}
                className="control-btn"
              />
              
              <Button
                type="primary"
                shape="circle"
                size="large"
                icon={isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                onClick={isPlaying ? pause : resume}
                className="play-pause-button"
              />
              
              <Button
                type="text"
                icon={<StepForwardOutlined />}
                onClick={next}
                disabled={queue.length === 0}
                className="control-btn"
              />
            </div>

            <div className="progress-section">
              <span className="time-display">{formatTime(currentTime)}</span>
              <Slider
                value={currentTime}
                max={duration || 0}
                onChange={handleSeek}
                tooltip={{ formatter: (value) => formatTime(value || 0) }}
                className="progress-slider"
              />
              <span className="time-display">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="player-right">
            <div className="volume-section">
              <VolumeIcon />
              <Slider
                value={volume * 100}
                onChange={handleVolumeChange}
                tooltip={{ formatter: (value) => `${value}%` }}
                className="volume-slider"
              />
            </div>
            
            <Button
              type="text"
              icon={<FullscreenOutlined />}
              onClick={toggleFullScreen}
              className="fullscreen-button"
            />
            
            {queue.length > 0 && (
              <div className="queue-badge">{queue.length}</div>
            )}
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="player-mobile">
          <div className="mobile-header">
            <div className="track-artwork-wrapper" onClick={toggleFullScreen}>
              {currentTrack.artwork ? (
                <img src={currentTrack.artwork} alt={currentTrack.title} className="track-artwork-img" />
              ) : (
                <div className="track-artwork-placeholder">
                  <SoundOutlined style={{ fontSize: 20 }} />
                </div>
              )}
            </div>
            
            <div className="track-details">
              <h4 className="track-title">{currentTrack.title}</h4>
              <p className="track-artist">{currentTrack.artist}</p>
            </div>

            <div className="mobile-controls">
              <Button
                type="text"
                icon={<StepBackwardOutlined />}
                onClick={previous}
                className="control-btn-mobile"
              />
              
              <Button
                type="primary"
                shape="circle"
                icon={isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                onClick={isPlaying ? pause : resume}
                className="play-pause-button-mobile"
              />
              
              <Button
                type="text"
                icon={<StepForwardOutlined />}
                onClick={next}
                className="control-btn-mobile"
              />
            </div>
          </div>

          <div className="mobile-progress">
            <Slider
              value={currentTime}
              max={duration || 0}
              onChange={handleSeek}
              className="progress-slider-mobile"
            />
            <div className="time-row">
              <span className="time-display">{formatTime(currentTime)}</span>
              <span className="time-display">{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}