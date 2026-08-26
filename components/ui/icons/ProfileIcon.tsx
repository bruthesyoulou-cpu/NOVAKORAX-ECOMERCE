'use client';

import React from 'react';

type IconProps = {
  size?: number;
  className?: string;
};

export default function ProfileIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`group/profile-icon transition-all duration-300 ${className}`}
    >
      <defs>
        {/* Dégradé métallique Or Luxe */}
        <linearGradient id="profile-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E5AB" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6623" />
        </linearGradient>
        {/* Dégradé Chrome dépoli */}
        <linearGradient id="chrome-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(240, 240, 240, 0.4)" />
          <stop offset="100%" stopColor="rgba(100, 100, 100, 0.1)" />
        </linearGradient>
      </defs>

      {/* Anneau doré extérieur (Daché) */}
      <circle
        cx="32"
        cy="32"
        r="28"
        stroke="url(#profile-gold)"
        strokeWidth="2.5"
        strokeDasharray="8 6"
        fill="none"
        className="transition-transform duration-1000 group-hover/profile-icon:rotate-[180deg] origin-center"
      />

      {/* Corps en verre/chrome dépoli - Tête */}
      <circle
        cx="32"
        cy="22"
        r="8"
        fill="url(#chrome-grad)"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="1.5"
        className="transition-all duration-300 group-hover/profile-icon:fill-white/30"
      />

      {/* Corps en verre/chrome dépoli - Épaules */}
      <path
        d="M16 46c0-6 6-12 16-12s16 6 16 12v2H16v-2z"
        fill="url(#chrome-grad)"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="1.5"
        className="transition-all duration-300 group-hover/profile-icon:fill-white/30"
      />
    </svg>
  );
}
