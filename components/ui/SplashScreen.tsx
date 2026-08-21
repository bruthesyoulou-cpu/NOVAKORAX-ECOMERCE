'use client';

import { useEffect, useState } from 'react';

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // Détecter l'option d'accessibilité de réduction des mouvements
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);

    // Début de la transition de fondu de sortie à 600ms
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 600);

    // Arrêt automatique et démontage complet après 800ms
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 800);

    return () => {
      mediaQuery.removeEventListener('change', listener);
      clearTimeout(fadeTimer);
      clearTimeout(timer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#030712] select-none pointer-events-none transition-opacity duration-200 ${
        isFadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Logo Novakorax Néo-Futuriste */}
      <div className="relative flex flex-col items-center space-y-6">
        
        {/* Cercle holographique cyan pulsant */}
        <div
          className={`relative w-24 h-24 rounded-full flex items-center justify-center border border-[#00E5FF]/40 bg-[#00E5FF]/5 shadow-[0_0_20px_rgba(0,229,255,0.3)] ${
            reducedMotion ? '' : 'animate-[pulse_1.5s_infinite]'
          }`}
        >
          {/* Le "N" central stylisé */}
          <span className="text-4xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-br from-[#00E5FF] to-[#FF7A00]">
            N
          </span>
        </div>

        {/* Texte d'inauguration */}
        <div className="text-center space-y-1.5">
          <h1 className="text-sm font-black uppercase tracking-[0.35em] text-white">
            NOVAKORAX
          </h1>
          <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-400">
            Orchestrated Streetwear
          </p>
        </div>

      </div>
    </div>
  );
}
