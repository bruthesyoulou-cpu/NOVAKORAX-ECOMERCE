'use client';

import React from 'react';

type IconProps = {
  className?: string;
  size?: number;
};

/**
 * 🛡️ 1. Glass Profile Icon (Badge d'identité / Bouclier 3D en verre dépoli avec liseré or/accent)
 */
export function GlassProfileIcon({ className = '', size = 48 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_8px_16px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        {/* Effet flou en verre dépoli */}
        <filter id="glass-blur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        {/* Gradient d'accent dynamique */}
        <linearGradient id="accent-grad" x1="0%" y1="0%" x2="100%" height="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
        {/* Liseré doré de luxe */}
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE259" />
          <stop offset="100%" stopColor="#FFA751" />
        </linearGradient>
      </defs>

      {/* Ombre et halo 3D de fond */}
      <path
        d="M50 15L15 30V55C15 72.5 50 85 50 85C50 85 85 72.5 85 55V30L50 15Z"
        fill="url(#accent-grad)"
        opacity="0.15"
      />

      {/* Cadre or / liseré de luxe de soutien arrière */}
      <path
        d="M50 12L12 28V55C12 75 50 88 50 88C50 88 88 75 88 55V28L50 12Z"
        stroke="url(#gold-grad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Plaque centrale en verre dépoli */}
      <path
        d="M50 18L20 32V55C20 69.5 50 80 50 80C50 80 80 69.5 80 55V32L50 18Z"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="1.5"
        filter="url(#glass-blur)"
      />

      {/* Silhouette de l'utilisateur brillante en relief */}
      <circle cx="50" cy="42" r="12" fill="url(#accent-grad)" className="animate-pulse" style={{ animationDuration: '4s' }} />
      <path
        d="M28 68C28 58 38 56 50 56C62 56 72 58 72 68C72 73 66 75 50 75C34 75 28 73 28 68Z"
        fill="url(#accent-grad)"
      />
    </svg>
  );
}

/**
 * 🛍️ 2. Glass Market Icon (Sac de luxe 3D en cuir noir/or aux reflets métalliques)
 */
export function GlassMarketIcon({ className = '', size = 48 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_8px_16px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="dark-cuir" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E1E24" />
          <stop offset="50%" stopColor="#0B0B0D" />
          <stop offset="100%" stopColor="#1C1B1F" />
        </linearGradient>
        <linearGradient id="accent-grad" x1="0%" y1="0%" x2="100%" height="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE259" />
          <stop offset="100%" stopColor="#FFA751" />
        </linearGradient>
      </defs>

      {/* L'anse du sac (or brillant 3D) */}
      <path
        d="M32 35C32 22 38 15 50 15C62 15 68 22 68 35"
        stroke="url(#gold-grad)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Corps du sac en cuir de luxe noir */}
      <path
        d="M20 35H80L85 80H15L20 35Z"
        fill="url(#dark-cuir)"
        stroke="url(#gold-grad)"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Plaque centrale en verre dépoli accentué */}
      <rect
        x="32"
        y="48"
        width="36"
        height="22"
        rx="6"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="url(#accent-grad)"
        strokeWidth="1.5"
        style={{ backdropFilter: 'blur(4px)' }}
      />

      {/* Logo monogramme N au centre */}
      <path
        d="M45 54V64M45 54L55 64M55 54V64"
        stroke="url(#accent-grad)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 🏪 3. Glass Boutique Icon (Vitrine commerciale high-tech 3D)
 */
export function GlassBoutiqueIcon({ className = '', size = 48 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_8px_16px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="accent-grad" x1="0%" y1="0%" x2="100%" height="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
        <linearGradient id="glass-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255, 255, 255, 0.15)" />
          <stop offset="100%" stopColor="rgba(255, 255, 255, 0.02)" />
        </linearGradient>
      </defs>

      {/* Toit de la boutique high-tech (3D relief) */}
      <path
        d="M10 32L50 15L90 32H10Z"
        fill="url(#accent-grad)"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="2"
      />

      {/* Corps en verre translucide de la vitrine */}
      <rect
        x="18"
        y="32"
        width="64"
        height="48"
        rx="4"
        fill="url(#glass-grad)"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.5"
        style={{ backdropFilter: 'blur(6px)' }}
      />

      {/* Les piliers lumineux latéraux */}
      <line x1="24" y1="32" x2="24" y2="80" stroke="url(#accent-grad)" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="76" y1="32" x2="76" y2="80" stroke="url(#accent-grad)" strokeWidth="3.5" strokeLinecap="round" />

      {/* Mannequin ou portant d'exposition 3D en verre dépoli */}
      <path
        d="M44 48H56V52L53 72H47L44 52V48Z"
        fill="rgba(255, 255, 255, 0.2)"
        stroke="url(#accent-grad)"
        strokeWidth="1"
      />
      <circle cx="50" cy="44" r="3.5" fill="url(#accent-grad)" />

      {/* Socle métallique de base */}
      <rect
        x="12"
        y="80"
        width="76"
        height="8"
        rx="3"
        fill="#12131A"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/**
 * 🤝 4. Glass Fondation Icon (Cœur de solidarité en cristal 3D émeraude/or)
 */
export function GlassFondationIcon({ className = '', size = 48 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_8px_16px_rgba(16,185,129,0.4)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        {/* Dégradé émeraude solidaire */}
        <linearGradient id="emerald-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        {/* Liseré or brillant */}
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE259" />
          <stop offset="100%" stopColor="#FFA751" />
        </linearGradient>
      </defs>

      {/* Silhouette des mains en verre poli de soutien */}
      <path
        d="M15 75C28 72 40 60 50 50C60 60 72 72 85 75C80 85 20 85 15 75Z"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="1.5"
        style={{ backdropFilter: 'blur(4px)' }}
      />

      {/* Cœur central en cristal émeraude 3D découpé en facettes */}
      <path
        d="M50 20C42 10 25 12 25 28C25 45 50 62 50 62C50 62 75 45 75 28C75 12 58 10 50 20Z"
        fill="url(#emerald-grad)"
        stroke="url(#gold-grad)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Facette lumineuse interne */}
      <path
        d="M50 25L32 30C35 45 50 56 50 56C50 56 65 45 68 30L50 25Z"
        fill="rgba(255, 255, 255, 0.15)"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1"
      />
    </svg>
  );
}
