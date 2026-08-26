'use client';

import React, { useState } from 'react';
import { ShieldCheck, Heart, Sparkles, AlertCircle, TrendingUp, HelpCircle } from 'lucide-react';

export type KoraxKarmaBadgeProps = {
  koraxScore: number;
  karmaPoints: number;
  size?: number;
  interactive?: boolean;
};

export function getTierInfo(score: number) {
  if (score >= 900) {
    return {
      name: 'Guardian 🛡️',
      color: 'from-purple-600 via-fuchsia-500 to-pink-500',
      neonColor: 'rgba(217, 70, 239, 0.8)',
      glowClass: 'shadow-[0_0_25px_rgba(217,70,239,0.8)] border-fuchsia-500',
      textColor: 'text-fuchsia-400',
      discount: 20,
      description: 'Protecteur Suprême. Avantages : -20% de réduction active sur le Market, livraison express gratuite prioritaire et accès VIP aux événements physiques.',
    };
  } else if (score >= 700) {
    return {
      name: 'Platinum 💎',
      color: 'from-cyan-400 via-blue-500 to-indigo-600',
      neonColor: 'rgba(6, 182, 212, 0.8)',
      glowClass: 'shadow-[0_0_20px_rgba(6,182,212,0.7)] border-cyan-400',
      textColor: 'text-cyan-400',
      discount: 15,
      description: 'Membre Élite. Avantages : -15% de réduction active sur tout le catalogue et accès prioritaire aux drops ultra-limités.',
    };
  } else if (score >= 500) {
    return {
      name: 'Gold 🥇',
      color: 'from-yellow-400 to-amber-500',
      neonColor: 'rgba(245, 158, 11, 0.8)',
      glowClass: 'shadow-[0_0_20px_rgba(245,158,11,0.6)] border-amber-500',
      textColor: 'text-amber-400',
      discount: 10,
      description: 'Ambassadeur Actif. Avantages : -10% de réduction active sur le Market et support client prioritaire par l\'IA KATH.',
    };
  } else if (score >= 300) {
    return {
      name: 'Silver 🥈',
      color: 'from-slate-300 to-slate-500',
      neonColor: 'rgba(148, 163, 184, 0.5)',
      glowClass: 'shadow-[0_0_15px_rgba(148,163,184,0.4)] border-slate-400',
      textColor: 'text-slate-300',
      discount: 5,
      description: 'Abonné Fiable. Avantages : -5% de réduction active sur les vêtements et streetwear.',
    };
  } else {
    return {
      name: 'Bronze 🥉',
      color: 'from-amber-800 to-orange-900',
      neonColor: 'rgba(180, 83, 9, 0.4)',
      glowClass: 'shadow-[0_0_10px_rgba(180,83,9,0.3)] border-amber-800',
      textColor: 'text-amber-600',
      discount: 0,
      description: 'Débutant de l\'Écosystème. Passez au niveau supérieur en effectuant des achats ou en faisant des micro-dons.',
    };
  }
}

export default function KoraxKarmaBadge({
  koraxScore = 500,
  karmaPoints = 0,
  size = 140,
  interactive = true
}: KoraxKarmaBadgeProps) {
  const [showDetails, setShowDetails] = useState(false);

  const normalizedScore = Math.min(1000, Math.max(0, koraxScore));
  const tierInfo = getTierInfo(normalizedScore);

  // Calcul du SVG circulaire de progression
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedScore / 1000) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-4" style={{
      // @ts-ignore
      '--accent-primary': normalizedScore >= 900 ? '#D946EF' : normalizedScore >= 700 ? '#06B6D4' : normalizedScore >= 500 ? '#F59E0B' : '#94A3B8',
      '--accent-gradient': `linear-gradient(to top right, var(--tw-gradient-stops))`,
      '--accent-glow': tierInfo.neonColor
    } as React.CSSProperties}>
      {/* Badge Interactif Animé */}
      <div 
        onClick={() => interactive && setShowDetails(!showDetails)}
        className="relative rounded-full cursor-pointer transition-all duration-500 transform hover:scale-105 active:scale-95 flex items-center justify-center bg-white/[0.03] border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.37)] shadow-[inset_0_0_20px_rgba(255,255,255,0.05)]"
        style={{ 
          width: size, 
          height: size,
          boxShadow: '0 0 20px var(--accent-glow)'
        }}
      >
        {/* SVG de progression circulaire */}
        <svg 
          className="absolute transform -rotate-90 select-none pointer-events-none"
          width={size} 
          height={size} 
          viewBox="0 0 120 120"
        >
          {/* Cercle de fond (piste) */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Cercle de progression néon */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke={`url(#gradient-${normalizedScore})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out animate-pulse"
            style={{ animationDuration: '4s' }}
          />

          {/* Définitions des gradients colorés */}
          <defs>
            <linearGradient id={`gradient-${normalizedScore}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent-primary)" />
              <stop offset="100%" stopColor="#00F0FF" />
            </linearGradient>
          </defs>
        </svg>

        {/* Contenu textuel à l'intérieur du cercle */}
        <div className="text-center z-10 flex flex-col items-center px-3">
          <span 
            className="text-[10px] font-mono tracking-widest uppercase opacity-75 font-semibold"
            style={{ color: 'var(--accent-primary)' }}
          >
            Korax
          </span>
          <span className="text-2xl font-black font-mono leading-none tracking-tight text-white mt-0.5">
            {normalizedScore}
          </span>
          <div className="flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
            <Heart size={10} className="text-[#FF7A00] fill-[#FF7A00] animate-pulse" />
            <span className="text-[9px] font-mono font-bold text-amber-400">
              {karmaPoints} XP
            </span>
          </div>
        </div>

        {/* Icône de réputation flottante */}
        <div 
          className={`absolute -top-1 -right-1 p-1.5 rounded-full text-slate-950 shadow-lg border border-white/20 scale-90 bg-gradient-to-tr ${tierInfo.color}`}
        >
          <ShieldCheck size={14} className="animate-bounce" style={{ animationDuration: '3s' }} />
        </div>
      </div>

      {/* Titre du palier sous le badge */}
      <div className="mt-3 text-center">
        <h4 className={`text-xs font-black uppercase tracking-wider ${tierInfo.textColor}`}>
          Statut : {tierInfo.name}
        </h4>
        {tierInfo.discount > 0 && (
          <p className="text-[10px] text-emerald-400 font-bold mt-0.5 flex items-center justify-center gap-1 animate-pulse">
            <Sparkles size={12} /> Réduction active : -{tierInfo.discount}%
          </p>
        )}
      </div>

      {/* Modal / Bulle de détails si cliqué et interactif */}
      {interactive && showDetails && (
        <div 
          className="mt-4 p-4 rounded-2xl bg-black/80 border backdrop-blur-xl shadow-2xl text-left max-w-xs animate-slideDown"
          style={{
            borderColor: 'var(--accent-border)',
            boxShadow: '0 8px 32px var(--accent-glow)'
          }}
        >
          <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
            <span 
              className="text-[10px] font-black uppercase tracking-wider font-mono"
              style={{ color: 'var(--accent-primary)' }}
            >
              Fiche de Réputation IA
            </span>
            <button 
              onClick={() => setShowDetails(false)}
              className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
            >
              ✕ Fermer
            </button>
          </div>
          
          <div className="space-y-2">
            <p className="text-[11px] leading-relaxed text-slate-300">
              {tierInfo.description}
            </p>
            
            <div className="pt-2 border-t border-white/5 space-y-1.5 font-mono text-[9px] text-slate-400">
              <div className="flex justify-between">
                <span>Régularité Commandes</span>
                <span className="font-bold" style={{ color: 'var(--accent-primary)' }}>Inclus</span>
              </div>
              <div className="flex justify-between">
                <span>Dons FHT Solidaires</span>
                <span className="text-amber-400 font-bold">+{karmaPoints} XP</span>
              </div>
              <div className="flex justify-between">
                <span>Indicateur Conflits</span>
                <span className="text-emerald-400 font-bold">0 Litige actif</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center bg-white/5 p-2 rounded-xl border border-white/5 mt-2">
              <span className="text-[10px] text-slate-400 font-bold">Prochain palier :</span>
              <span className="text-[10px] font-black font-mono text-white">
                {normalizedScore >= 900 ? 'MAXIMUM' : normalizedScore >= 700 ? '900 pts (Guardian)' : normalizedScore >= 500 ? '700 pts (Platinum)' : normalizedScore >= 300 ? '500 pts (Gold)' : '300 pts (Silver)'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
