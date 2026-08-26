'use client';

import React from 'react';

type IconProps = {
  size?: number;
  className?: string;
};

export default function NfcIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`group/nfc-icon transition-all duration-300 ${className}`}
    >
      <defs>
        {/* Dégradé métallique Or Luxe */}
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E5AB" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6623" />
        </linearGradient>
        {/* Dégradé Obsidienne sombre */}
        <linearGradient id="obsidian-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E222B" />
          <stop offset="100%" stopColor="#090A0D" />
        </linearGradient>
        {/* Ombre de profondeur */}
        <filter id="depth-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.6" />
        </filter>
      </defs>

      {/* Corps principal : Carte Obsidienne en 3D */}
      <rect
        x="6"
        y="10"
        width="52"
        height="44"
        rx="8"
        fill="url(#obsidian-grad)"
        stroke="url(#gold-grad)"
        strokeWidth="2.5"
        filter="url(#depth-shadow)"
        className="transition-all duration-300 group-hover/nfc-icon:stroke-amber-400 group-hover/nfc-icon:scale-[1.02] transform origin-center"
      />

      {/* Grille interne dorée - Circuit imprimé */}
      <rect x="14" y="18" width="12" height="12" rx="2" stroke="url(#gold-grad)" strokeWidth="1.5" fill="none" />
      <path d="M20 18v12M14 24h12" stroke="url(#gold-grad)" strokeWidth="1.5" />

      {/* Ondes radio NFC pulsées */}
      <path
        d="M36 22c4.4-1.2 8.8.8 10 5s-.8 8.8-5 10"
        stroke="url(#gold-grad)"
        strokeWidth="3"
        strokeLinecap="round"
        className="transition-all duration-500 origin-center group-hover/nfc-icon:translate-x-1 opacity-80"
      />
      <path
        d="M42 16c8-2.2 16 1.4 18.2 9.4s-1.4 16-9.4 18.2"
        stroke="url(#gold-grad)"
        strokeWidth="2"
        strokeLinecap="round"
        className="transition-all duration-700 origin-center opacity-40 group-hover/nfc-icon:scale-105"
      />

      {/* Lignes de circuit arrière */}
      <path d="M26 24h14M32 30h8" stroke="url(#gold-grad)" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
}
