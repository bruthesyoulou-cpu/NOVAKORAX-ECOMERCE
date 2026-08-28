import React, { useState, useEffect } from 'react';

interface RateLimitCardProps {
  initialSeconds: number; // ex: 18 ou 54
  onFinish: () => void;
  onReset: () => void;
}

export const RateLimitCountdownCard: React.FC<RateLimitCardProps> = ({
  initialSeconds,
  onFinish,
  onReset,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  // 1. Décompte automatique chaque seconde
  useEffect(() => {
    if (secondsLeft <= 0) {
      onFinish();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, onFinish]);

  // 2. Gestion des raccourcis clavier sur PC (F5, Ctrl+R, Échap)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || (e.ctrlKey && e.key === 'r') || e.key === 'F5') {
        onReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onReset]);

  const percentage = Math.max(0, (secondsLeft / initialSeconds) * 100);

  return (
    <div className="w-full p-4 mt-3 rounded-2xl bg-neutral-900/90 border border-amber-500/30 backdrop-blur-md shadow-xl text-center animate-fade-in">
      {/* Icône et Titre Rassurant */}
      <div className="flex items-center justify-center gap-2 mb-2 text-amber-400">
        <span className="text-lg">🛡️</span>
        <h4 className="text-sm font-semibold tracking-wide uppercase">
          Protection de Sécurité Active
        </h4>
      </div>

      {/* Message Explicatif et Rassurant */}
      <p className="text-xs text-neutral-300 mb-3 leading-relaxed">
        Pour protéger votre compte contre les tentatives d&apos;accès abusives, un court délai de sécurité a été appliqué.
      </p>

      {/* Chronomètre Automatique en Direct */}
      <div className="flex items-center justify-center gap-2 my-2">
        <span className="text-2xl font-bold font-mono text-[var(--accent-primary)] animate-pulse">
          00:{secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft}
        </span>
      </div>

      {/* Barre de Progression Visuelle */}
      <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden mb-3">
        <div 
          className="h-full bg-gradient-to-r from-amber-500 to-[var(--accent-primary)] transition-all duration-1000 ease-linear"
          style={{ width: `${100 - percentage}%` }}
        />
      </div>

      {/* Boutons et Aide Raccourcis (Mobile & PC) */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-white/5 text-[11px] text-neutral-400">
        <span className="hidden sm:inline">
          Raccourcis : <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded border border-white/10 text-neutral-200">F5</kbd> ou <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded border border-white/10 text-neutral-200">Échap</kbd>
        </span>
        <button
          type="button"
          onClick={onReset}
          className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-white/10 transition-colors cursor-pointer"
        >
          🔄 Rafraîchir l&apos;écran
        </button>
      </div>
    </div>
  );
};

export default RateLimitCountdownCard;
