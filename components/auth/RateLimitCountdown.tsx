'use client';

import React, { useState, useEffect } from 'react';
import { Timer, RefreshCw, ShieldAlert } from 'lucide-react';

type RateLimitCountdownProps = {
  retryAfterSeconds: number;
  onFinish?: () => void;
  onReset?: () => void;
  isDarkMode?: boolean;
};

export default function RateLimitCountdown({
  retryAfterSeconds: initialSeconds,
  onFinish,
  onReset,
  isDarkMode = true
}: RateLimitCountdownProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const totalSeconds = Math.max(initialSeconds, 1);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      if (onFinish) onFinish();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (onFinish) onFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft, onFinish]);

  // Écouteur de touches clavier (F5 / Ctrl+R)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F5' || (e.ctrlKey && e.key === 'r')) {
        if (onReset) onReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onReset]);

  const percentage = Math.max(0, Math.min(100, (secondsLeft / totalSeconds) * 100));

  if (secondsLeft <= 0) return null;

  return (
    <div className={`p-4 rounded-2xl border backdrop-blur-2xl space-y-3 font-mono text-xs animate-fadeIn ${
      isDarkMode ? 'bg-amber-950/20 border-amber-500/40 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-900'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider">
          <Timer size={16} className="animate-pulse text-[#FF7A00]" />
          <span>Limite de sécurité atteinte</span>
        </div>

        <button
          type="button"
          onClick={() => {
            if (onReset) onReset();
          }}
          className="text-[10px] uppercase font-bold text-[#00E5FF] hover:underline flex items-center gap-1 cursor-pointer"
          title="Réinitialiser le formulaire (F5 / Ctrl+R)"
        >
          <RefreshCw size={12} /> Réinitialiser
        </button>
      </div>

      <p className="text-white text-xs font-semibold">
        ⏳ Limite de sécurité atteinte. Réessayez dans <strong className="text-[#00E5FF] text-sm">{secondsLeft}s</strong>...
      </p>

      {/* Barre de Progression Visuelle Animée */}
      <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden border border-white/10">
        <div 
          className="h-full bg-gradient-to-r from-[#FF7A00] via-amber-400 to-[#00E5FF] transition-all duration-1000 ease-linear shadow-[0_0_10px_rgba(0,229,255,0.5)]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
