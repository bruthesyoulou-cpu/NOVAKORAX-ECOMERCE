import React from 'react';

// VRAI LOGO OFFICIEL WAVE (Pingouin sur fond Bleu Cyan)
export const WaveLogo = ({ className = "w-7 h-7" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" rx="22" fill="#1DA1F2" />
    {/* Corps du Pingouin officiel Wave */}
    <path d="M50 20C41.7 20 35 26.7 35 35C35 40.5 37.8 45.4 42 47.9V70C42 74.4 45.6 78 50 78C54.4 78 58 74.4 58 70V47.9C62.2 45.4 65 40.5 65 35C65 26.7 58.3 20 50 20Z" fill="white" />
    <circle cx="45" cy="32" r="3" fill="#1DA1F2" />
    <circle cx="55" cy="32" r="3" fill="#1DA1F2" />
    <polygon points="48,37 52,37 50,42" fill="#FFA500" />
  </svg>
);

// VRAI LOGO OFFICIEL ORANGE MONEY (Carré Orange & Symbole OM)
export const OrangeMoneyLogo = ({ className = "w-7 h-7" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" rx="22" fill="#FF7900" />
    {/* Lettrage & Symbole Orange Money */}
    <rect x="22" y="32" width="56" height="36" rx="6" fill="#000000" />
    <text x="50" y="55" fill="#FF7900" fontSize="16" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
      OM
    </text>
  </svg>
);

// LOGO OFFICIEL FREE MONEY
export const FreeMoneyLogo = ({ className = "w-7 h-7" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" rx="22" fill="#E2001A" />
    <text x="50" y="60" fill="white" fontSize="22" fontWeight="900" fontStyle="italic" textAnchor="middle" fontFamily="sans-serif">
      free
    </text>
  </svg>
);
