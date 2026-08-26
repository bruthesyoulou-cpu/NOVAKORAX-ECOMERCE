'use client';

import React from 'react';

type IconProps = {
  size?: number;
  className?: string;
};

export default function CartIcon({ size = 24, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`group/cart-icon transition-all duration-300 ${className}`}
    >
      <defs>
        {/* Dégradé métallique Or Luxe */}
        <linearGradient id="cart-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E5AB" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6623" />
        </linearGradient>
        {/* Effet verre dépoli pour le panier */}
        <linearGradient id="glass-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255, 255, 255, 0.15)" />
          <stop offset="100%" stopColor="rgba(255, 255, 255, 0.02)" />
        </linearGradient>
      </defs>

      {/* Barre métallique de poussée (Or) */}
      <path
        d="M8 12h8l8 32h28l8-22H22"
        stroke="url(#cart-gold)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-all duration-300 group-hover/cart-icon:stroke-amber-400"
      />

      {/* Corps du panier en verre dépoli (Glassmorphism) */}
      <polygon
        points="22,18 56,18 50,38 26,38"
        fill="url(#glass-grad)"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.5"
        className="transition-all duration-300 group-hover/cart-icon:fill-white/[0.22] group-hover/cart-icon:-translate-y-0.5"
      />

      {/* Roues dorées 3D */}
      <circle
        cx="28"
        cy="50"
        r="5"
        fill="url(#obsidian-grad)"
        stroke="url(#cart-gold)"
        strokeWidth="2.5"
        className="transition-transform duration-500 group-hover/cart-icon:rotate-[360deg] origin-[28px_50px]"
      />
      <circle
        cx="48"
        cy="50"
        r="5"
        fill="url(#obsidian-grad)"
        stroke="url(#cart-gold)"
        strokeWidth="2.5"
        className="transition-transform duration-500 group-hover/cart-icon:rotate-[360deg] origin-[48px_50px]"
      />
    </svg>
  );
}
