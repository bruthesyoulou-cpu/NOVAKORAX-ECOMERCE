'use client';

import React, { useEffect, useState } from 'react';
import { useGlobalApp } from '@/providers/GlobalAppProvider';

export default function AnimatedTextileBackground() {
  const { animatedTextileEnabled } = useGlobalApp();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !animatedTextileEnabled) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 pointer-events-none overflow-hidden select-none -z-10 transition-opacity duration-1000 ease-in-out opacity-100"
      aria-hidden="true"
    >
      {/* 1. Couche de dégradé de base Bleu Nuit Profond */}
      <div className="absolute inset-0 bg-[#071328]/95" />

      {/* 2. Ondulation Lumineuse Orange Solaire (Haut Droite) */}
      <div 
        className="absolute -top-[20%] -right-[15%] w-[65vw] h-[65vw] rounded-full blur-[120px] opacity-25 animate-pulse transition-all duration-1000"
        style={{
          background: 'radial-gradient(circle, #FF7900 0%, rgba(255, 121, 0, 0.4) 45%, transparent 70%)',
          animationDuration: '8s'
        }}
      />

      {/* 3. Ondulation Lumineuse Teinte Accent Dynamique (Centre Gauche) */}
      <div 
        className="absolute top-[35%] -left-[20%] w-[75vw] h-[75vw] rounded-full blur-[140px] opacity-20 animate-pulse transition-all duration-1000"
        style={{
          background: 'radial-gradient(circle, var(--accent-primary) 0%, var(--accent-glow) 50%, transparent 75%)',
          animationDuration: '10s'
        }}
      />

      {/* 4. Ondulation Lumineuse Bleu Nuit / Violet (Bas Droite) */}
      <div 
        className="absolute -bottom-[20%] right-[10%] w-[60vw] h-[60vw] rounded-full blur-[130px] opacity-30 animate-pulse transition-all duration-1000"
        style={{
          background: 'radial-gradient(circle, #1E3A8A 0%, rgba(10, 31, 68, 0.6) 50%, transparent 70%)',
          animationDuration: '12s'
        }}
      />

      {/* 5. Texture Textile Subtile (Grille Géométrique Micro-Fibre) */}
      <div 
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(var(--accent-primary) 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />
    </div>
  );
}
