'use client';

import React, { useState, useEffect } from 'react';

interface AppSplashScreenProps {
  onComplete?: () => void;
}

export default function AppSplashScreen({ onComplete }: AppSplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    // 1. Vérification de l'accessibilité relative aux animations
    const prefersReducedMotion = typeof window !== 'undefined' 
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
      : false;

    if (prefersReducedMotion) {
      // Si l'utilisateur préfère des mouvements réduits, bypass instantané
      setShouldRender(false);
      if (onComplete) onComplete();
      return;
    }

    // 2. Cycle d'animation de démarrage cinématique
    // Durée d'affichage du boot logo : 1400ms
    const timerShow = setTimeout(() => {
      setIsVisible(false); // Lance le fondu de sortie
    }, 1400);

    // Durée totale d'attente avant démontage : 1800ms (400ms de transition de sortie)
    const timerDismiss = setTimeout(() => {
      setShouldRender(false);
      if (onComplete) onComplete();
    }, 1850);

    return () => {
      clearTimeout(timerShow);
      clearTimeout(timerDismiss);
    };
  }, [onComplete]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#030712] transition-opacity duration-500 ease-out select-none pointer-events-none ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Halo de lueur dorée néo-futuriste en arrière-plan */}
      <div 
        className={`absolute w-64 h-64 rounded-full bg-gradient-to-tr from-[#D4AF37]/5 via-[#FF7A00]/5 to-transparent blur-3xl transform transition-transform duration-1000 ${
          isVisible ? 'scale-110' : 'scale-90 opacity-0'
        }`} 
      />

      <div className="relative z-10 w-44 h-44 flex flex-col items-center justify-center gap-4">
        {/* Logo Corbeau Géométrique SVG animé */}
        <div className={`w-32 h-32 transition-transform duration-1000 ${isVisible ? 'scale-100' : 'scale-105'}`}>
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <linearGradient id="gold-gradient-splash" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D4AF37" />
                <stop offset="30%" stopColor="#F59E0B" />
                <stop offset="70%" stopColor="#FFD700" />
                <stop offset="100%" stopColor="#9A7B1C" />
              </linearGradient>
              <linearGradient id="obsidian-gradient-splash" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="50%" stopColor="#020617" />
                <stop offset="100%" stopColor="#000000" />
              </linearGradient>
              <linearGradient id="shine-gradient-splash" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.12)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
              <filter id="neon-glow-splash" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <style>{`
              .facet-splash {
                fill: url(#obsidian-gradient-splash);
                fill-opacity: 0;
                stroke: url(#gold-gradient-splash);
                stroke-width: 1.5;
                stroke-linejoin: round;
                stroke-dasharray: 600;
                stroke-dashoffset: 600;
                animation: drawLinesSplash 1.1s cubic-bezier(0.25, 1, 0.5, 1) forwards, fillFacetsSplash 0.4s ease-out 1.0s forwards;
              }

              .shine-overlay-splash {
                fill: url(#shine-gradient-splash);
                opacity: 0;
                animation: sweepShineSplash 2.5s ease-in-out infinite 1.4s;
                pointer-events: none;
              }

              @keyframes drawLinesSplash {
                to { stroke-dashoffset: 0; }
              }

              @keyframes fillFacetsSplash {
                to { fill-opacity: 0.95; }
              }

              @keyframes sweepShineSplash {
                0% { transform: translate(-100px, -100px); opacity: 0; }
                15% { opacity: 1; }
                30% { transform: translate(100px, 100px); opacity: 0; }
                100% { transform: translate(100px, 100px); opacity: 0; }
              }
            `}</style>

            <g filter="url(#neon-glow-splash)">
              <polygon points="40,90 80,75 70,100" className="facet-splash" style={{ animationDelay: '0s' }} />
              <polygon points="80,75 110,65 115,90 70,100" className="facet-splash" style={{ animationDelay: '0.08s' }} />
              <polygon points="90,83 95,80 100,83 95,86" fill="url(#gold-gradient-splash)" stroke="none" />
              <polygon points="70,100 115,90 100,125 75,120" className="facet-splash" style={{ animationDelay: '0.16s' }} />
              <polygon points="100,125 115,90 145,115 130,150 95,145" className="facet-splash" style={{ animationDelay: '0.24s' }} />
              <polygon points="110,65 155,45 140,80 115,90" className="facet-splash" style={{ animationDelay: '0.12s' }} />
              <polygon points="155,45 185,35 165,70 140,80" className="facet-splash" style={{ animationDelay: '0.20s' }} />
              <polygon points="140,80 165,70 150,105 145,115" className="facet-splash" style={{ animationDelay: '0.28s' }} />
              <polygon points="95,145 130,150 115,175 85,160" className="facet-splash" style={{ animationDelay: '0.32s' }} />
              <polygon points="115,175 130,150 155,185 130,190" className="facet-splash" style={{ animationDelay: '0.36s' }} />
            </g>

            <rect x="0" y="0" width="200" height="200" className="shine-overlay-splash" clipPath="url(#crow-clip-splash)" />
            <clipPath id="crow-clip-splash">
              <path d="M 40,90 L 80,75 L 110,65 L 155,45 L 185,35 L 165,70 L 150,105 L 145,115 L 155,185 L 130,190 L 115,175 L 85,160 L 95,145 L 75,120 L 70,100 Z" />
            </clipPath>
          </svg>
        </div>

        {/* Sous-titre textuel avec fondu */}
        <div className="text-center space-y-1">
          <h2 className="text-sm font-black tracking-[0.25em] text-white uppercase bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            NOVAKORAX
          </h2>
          <p className="text-[7px] font-mono tracking-[0.3em] uppercase text-[#D4AF37]/80 animate-pulse">
            Luxury & Solidarity
          </p>
        </div>
      </div>
    </div>
  );
}
