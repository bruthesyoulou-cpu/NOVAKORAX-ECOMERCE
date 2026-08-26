'use client';

import React from 'react';

type IconProps = {
  size?: number;
  className?: string;
};

export default function VipDropIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`group/vip-icon transition-all duration-300 ${className}`}
    >
      <defs>
        {/* Dégradé métallique Or Luxe */}
        <linearGradient id="vip-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E5AB" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6623" />
        </linearGradient>
        {/* Dégradé Obsidienne sombre */}
        <linearGradient id="vip-obsidian" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2A2E3D" />
          <stop offset="100%" stopColor="#0B0D13" />
        </linearGradient>
      </defs>

      {/* Couronne en relief 3D métallique */}
      <path
        d="M12 46l6-24 14 12 14-12 6 24H12z"
        fill="url(#vip-obsidian)"
        stroke="url(#vip-gold)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        className="transition-all duration-300 group-hover/vip-icon:scale-[1.04] origin-center"
      />

      {/* Pointes de couronne dorées */}
      <circle cx="18" cy="22" r="3" fill="url(#vip-gold)" />
      <circle cx="32" cy="34" r="3" fill="url(#vip-gold)" />
      <circle cx="46" cy="22" r="3" fill="url(#vip-gold)" />

      {/* Lignes de reflets internes */}
      <path
        d="M20 40h24M24 36h16"
        stroke="url(#vip-gold)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Étoiles étincelantes en haut à droite (Micro-animation hover) */}
      <path
        d="M48 10l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4z"
        fill="url(#vip-gold)"
        className="transition-all duration-700 opacity-60 group-hover/vip-icon:scale-125 group-hover/vip-icon:translate-x-1 origin-center"
      />
    </svg>
  );
}
