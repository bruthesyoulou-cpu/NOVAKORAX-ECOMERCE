'use client';

import React from 'react';

interface LogoSplashTransitionProps {
  isVisible: boolean;
  message?: string;
}

export default function LogoSplashTransition({ isVisible, message }: LogoSplashTransitionProps) {
  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#050505] transition-opacity duration-300 select-none pointer-events-auto"
      style={{ opacity: isVisible ? 1 : 0 }}
    >
      {/* Glow Halo Background */}
      <div className="absolute w-72 h-72 rounded-full bg-gradient-to-tr from-[#00F0FF]/5 via-[#D4AF37]/5 to-transparent blur-3xl animate-pulse" />

      <div className="relative z-10 w-44 h-44 flex flex-col items-center justify-center gap-4">
        {/* Animated Crow SVG */}
        <div className="w-32 h-32 animate-bounce" style={{ animationDuration: '3s' }}>
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <linearGradient id="gold-gradient-transition" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D4AF37" />
                <stop offset="30%" stopColor="#F59E0B" />
                <stop offset="70%" stopColor="#FFD700" />
                <stop offset="100%" stopColor="#9A7B1C" />
              </linearGradient>
              <linearGradient id="obsidian-gradient-transition" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="50%" stopColor="#020617" />
                <stop offset="100%" stopColor="#000000" />
              </linearGradient>
              <linearGradient id="shine-gradient-transition" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(0, 240, 255, 0)" />
                <stop offset="50%" stopColor="rgba(0, 240, 255, 0.15)" />
                <stop offset="100%" stopColor="rgba(0, 240, 255, 0)" />
              </linearGradient>
              <filter id="neon-glow-transition" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <style>{`
              .facet-transition {
                fill: url(#obsidian-gradient-transition);
                fill-opacity: 0.95;
                stroke: url(#gold-gradient-transition);
                stroke-width: 1.5;
                stroke-linejoin: round;
                animation: pulseGlowTransition 2s ease-in-out infinite alternate;
              }

              .shine-overlay-transition {
                fill: url(#shine-gradient-transition);
                opacity: 0;
                animation: sweepShineTransition 2s ease-in-out infinite;
                pointer-events: none;
              }

              @keyframes pulseGlowTransition {
                0% {
                  stroke: url(#gold-gradient-transition);
                  filter: drop-shadow(0 0 2px rgba(212, 175, 55, 0.2));
                }
                100% {
                  stroke: #00F0FF;
                  filter: drop-shadow(0 0 8px rgba(0, 240, 255, 0.6));
                }
              }

              @keyframes sweepShineTransition {
                0% { transform: translate(-120px, -120px); opacity: 0; }
                15% { opacity: 1; }
                35% { transform: translate(120px, 120px); opacity: 0; }
                100% { transform: translate(120px, 120px); opacity: 0; }
              }
            `}</style>

            <g filter="url(#neon-glow-transition)">
              <polygon points="40,90 80,75 70,100" className="facet-transition" />
              <polygon points="80,75 110,65 115,90 70,100" className="facet-transition" />
              <polygon points="90,83 95,80 100,83 95,86" fill="#00F0FF" stroke="none" />
              <polygon points="70,100 115,90 100,125 75,120" className="facet-transition" />
              <polygon points="100,125 115,90 145,115 130,150 95,145" className="facet-transition" />
              <polygon points="110,65 155,45 140,80 115,90" className="facet-transition" />
              <polygon points="155,45 185,35 165,70 140,80" className="facet-transition" />
              <polygon points="140,80 165,70 150,105 145,115" className="facet-transition" />
              <polygon points="95,145 130,150 115,175 85,160" className="facet-transition" />
              <polygon points="115,175 130,150 155,185 130,190" className="facet-transition" />
            </g>

            <rect x="0" y="0" width="200" height="200" className="shine-overlay-transition" clipPath="url(#crow-clip-transition)" />
            <clipPath id="crow-clip-transition">
              <path d="M 40,90 L 80,75 L 110,65 L 155,45 L 185,35 L 165,70 L 150,105 L 145,115 L 155,185 L 130,190 L 115,175 L 85,160 L 95,145 L 75,120 L 70,100 Z" />
            </clipPath>
          </svg>
        </div>

        {/* Dynamic Loading Message */}
        {message && (
          <div className="text-center">
            <p className="text-[10px] font-mono tracking-[0.25em] text-[#00F0FF] uppercase animate-pulse">
              {message}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
