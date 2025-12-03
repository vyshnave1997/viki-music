'use client';

import { useEffect, useRef, useState } from 'react';
import { useAudio } from '@/context/AudioContext';
import './FullScreenPlayer.scss';

// Audio Equalizer Background Component
function AudioEqualizerBars() {
  const [bars, setBars] = useState<number[]>([]);
  const numBars = 60;

  useEffect(() => {
    const initialBars = Array.from({ length: numBars }, () => 
      Math.random() * 100
    );
    setBars(initialBars);

    const interval = setInterval(() => {
      setBars(prevBars => 
        prevBars.map((_, index) => {
          const wave = Math.sin(Date.now() / 500 + index / 3) * 30 + 50;
          const random = Math.random() * 30;
          return Math.max(10, Math.min(100, wave + random));
        })
      );
    }, 80);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Glow effect */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '80%',
        height: '60%',
        background: 'radial-gradient(ellipse, rgba(255, 0, 0, 0.15) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Equalizer bars container */}
      <div style={{
        position: 'absolute',
        bottom: '0',
        left: '0',
        right: '0',
        height: '40%',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: '4px',
        padding: '0 40px',
        pointerEvents: 'none',
        zIndex: 0
      }}>
        {bars.map((height, index) => {
          const hue = 0 + (index / numBars) * 60;
          
          return (
            <div
              key={index}
              style={{
                width: `${100 / numBars}%`,
                maxWidth: '20px',
                height: `${height}%`,
                background: `linear-gradient(to top, 
                  hsl(${hue}, 100%, 50%), 
                  hsl(${hue}, 100%, 70%))`,
                borderRadius: '4px 4px 0 0',
                boxShadow: `0 0 20px hsla(${hue}, 100%, 60%, 0.6),
                           0 0 40px hsla(${hue}, 100%, 60%, 0.3)`,
                transition: 'height 0.08s ease-out',
                position: 'relative'
              }}
            >
              <div style={{
                position: 'absolute',
                bottom: '-50%',
                left: 0,
                right: 0,
                height: '50%',
                background: `linear-gradient(to bottom, 
                  hsla(${hue}, 100%, 50%, 0.3), 
                  transparent)`,
                borderRadius: '0 0 4px 4px',
                filter: 'blur(2px)'
              }} />
            </div>
          );
        })}
      </div>


    </>
  );
}

export default function FullScreenPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    pause,
    resume,
    next,
    previous,
    seek,
    setVolume,
    toggleFullScreen
  } = useAudio();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!canvasRef.current || !isPlaying) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 512;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const bars = 100;
      const radius = 150;

      for (let i = 0; i < bars; i++) {
        const index = Math.floor((i / bars) * bufferLength);
        const value = dataArray[index] / 255;
        const barHeight = value * 200;

        const angle = (i / bars) * Math.PI * 2;
        const x1 = centerX + Math.cos(angle) * radius;
        const y1 = centerY + Math.sin(angle) * radius;
        const x2 = centerX + Math.cos(angle) * (radius + barHeight);
        const y2 = centerY + Math.sin(angle) * (radius + barHeight);

        const hue = (i / bars) * 360;
        const gradientColor = `hsl(${hue}, 100%, 50%)`;
        
        const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
        gradient.addColorStop(0, gradientColor);
        gradient.addColorStop(1, `hsl(${hue}, 100%, 70%)`);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 20;
        ctx.shadowColor = gradientColor;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Pulsing circle
      const avgValue = dataArray.reduce((a, b) => a + b) / bufferLength / 255;
      const pulseRadius = radius * (0.8 + avgValue * 0.4);

      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(220, 38, 38, ${0.3 + avgValue * 0.7})`;
      ctx.lineWidth = 2;
      ctx.shadowBlur = 30;
      ctx.shadowColor = '#dc2626';
      ctx.stroke();
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);

  if (!currentTrack) return null;

  const formatTime = (seconds: number) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fullscreen-player">
      {/* Audio Equalizer Bars Background */}
      <AudioEqualizerBars />
      
      <canvas ref={canvasRef} className="visualizer-canvas-full" />

      <button className="close-btn" onClick={toggleFullScreen}>
        ✕
      </button>

      <div className="fullscreen-content">
        <div className="track-artwork-large" style={{ 
          animation: 'none',
          transform: 'none'
        }}>
          {currentTrack.artwork ? (
            <img 
              src={currentTrack.artwork} 
              alt={currentTrack.title}
              style={{
                animation: 'none',
                transform: 'none'
              }}
            />
          ) : (
            <div className="artwork-placeholder-large">🎵</div>
          )}
        </div>

        <div className="track-info-large">
          <h1>{currentTrack.title}</h1>
          <h2>{currentTrack.artist}</h2>
          <span className="source-badge-large">{currentTrack.source}</span>
        </div>

        <div className="progress-section">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={(e) => seek(parseFloat(e.target.value))}
            className="seek-bar-large"
          />
          <div className="time-labels">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="controls-large">
          <button onClick={previous} className="control-btn">
            ⏮
          </button>
          <button
            onClick={isPlaying ? pause : resume}
            className="control-btn play-btn-large"
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button onClick={next} className="control-btn">
            ⏭
          </button>
        </div>

        <div className="volume-section">
          <span className="volume-icon-large">
            {volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="volume-slider-large"
          />
        </div>
      </div>
    </div>
  );
}