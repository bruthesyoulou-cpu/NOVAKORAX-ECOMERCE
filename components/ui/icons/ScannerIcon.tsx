'use client';

import React from 'react';

type IconProps = {
  size?: number;
  className?: string;
};

export default function ScannerIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`group/scanner-icon transition-all duration-300 ${className}`}
    >
      <defs>
        {/* Dégradé métallique Or Luxe */}
        <linearGradient id="scan-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E5AB" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6623" />
        </linearGradient>
      </defs>

      {/* Coins extérieurs du scanner */}
      <path d="M10 20v-8h8M54 20v-8h-8M10 44v8h8M54 44v8h-8" stroke="url(#scan-gold)" strokeWidth="3" strokeLinecap="round" />

      {/* Grille de scan dépolie */}
      <rect x="14" y="14" width="36" height="36" rx="4" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

      {/* Laser horizontal animé (Style CSS inline portable) */}
      <line
        x1="12"
        y1="20"
        x2="52"
        y2="20"
        stroke="url(#scan-gold)"
        strokeWidth="3.5"
        strokeLinecap="round"
        style={{
          animation: 'scannerLine 2.5s ease-in-out infinite',
        }}
      />

      <style>{`
        @keyframes scannerLine {
          0%, 100% { transform: translateY(0px); opacity: 0.4; }
          50% { transform: translateY(24px); opacity: 1; filter: drop-shadow(0 0 4px #D4AF37); }
        }
      `}</style>
    </svg>
  );
}
