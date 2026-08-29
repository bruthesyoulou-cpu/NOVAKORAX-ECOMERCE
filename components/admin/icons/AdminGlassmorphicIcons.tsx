'use client';

import React from 'react';

type IconProps = {
  className?: string;
  size?: number;
};

/**
 * 🛡️ 1. SAS Validation Marchands & KYC (Vitrine 3D en verre dépoli avec sceau de validation)
 */
export function GlassAdminVendorIcon({ className = '', size = 36 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_12px_var(--accent-glow)] transition-all duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="vendor-glass-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#00F0FF" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="gold-seal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
      </defs>
      {/* Vitrine Boutique 3D Verre Dépoli */}
      <path
        d="M20 40L28 20H72L80 40M20 40H80M20 40V80H80V40"
        stroke="url(#vendor-glass-grad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(255, 255, 255, 0.05)"
      />
      {/* Auvent de Vitrine */}
      <path
        d="M20 40C25 46 30 46 35 40C40 46 45 46 50 40C55 46 60 46 65 40C70 46 75 46 80 40"
        stroke="#FF7A00"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Sceau de Validation Doré 3D */}
      <circle cx="68" cy="65" r="14" fill="url(#gold-seal)" shadow-lg="true" />
      <path d="M63 65L67 69L74 61" stroke="#0A0A0A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 🛵 2. Supervision Flotte & Livraisons Live (Radar GPS 3D avec balise pulsée néon)
 */
export function GlassAdminDeliveryIcon({ className = '', size = 36 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_12px_var(--accent-glow)] transition-all duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="gps-radar-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="100%" stopColor="var(--accent-primary)" />
        </linearGradient>
      </defs>
      {/* Cercles de Radar GPS Concaves */}
      <circle cx="50" cy="50" r="38" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="50" cy="50" r="26" stroke="rgba(0, 240, 255, 0.3)" strokeWidth="2" />
      <circle cx="50" cy="50" r="14" stroke="rgba(255, 122, 0, 0.5)" strokeWidth="2" />
      {/* Ligne Balayeuse de Radar */}
      <path d="M50 50L78 22" stroke="url(#gps-radar-grad)" strokeWidth="3" strokeLinecap="round" />
      {/* Pin GPS 3D Néon Centré */}
      <path
        d="M50 25C43 25 38 30 38 37C38 47 50 62 50 62C50 62 62 47 62 37C62 30 57 25 50 25Z"
        fill="url(#gps-radar-grad)"
      />
      <circle cx="50" cy="37" r="4" fill="#0A0A0A" />
    </svg>
  );
}

/**
 * 🚀 3. Mises à Jour, Releases & Déploiements (Terminal de commande 3D)
 */
export function GlassAdminReleaseIcon({ className = '', size = 36 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_12px_var(--accent-glow)] transition-all duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="term-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="var(--accent-primary)" />
        </linearGradient>
      </defs>
      {/* Boîtier de Terminal Verre Néon */}
      <rect
        x="18"
        y="22"
        width="64"
        height="56"
        rx="12"
        fill="rgba(10, 10, 10, 0.75)"
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="2"
      />
      {/* Barre de Fenêtre du Terminal */}
      <path d="M18 34H82" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="2" />
      <circle cx="26" cy="28" r="2.5" fill="#EF4444" />
      <circle cx="34" cy="28" r="2.5" fill="#F59E0B" />
      <circle cx="42" cy="28" r="2.5" fill="#10B981" />
      {/* Prompt CLI > _ */}
      <path d="M28 46L36 52L28 58" stroke="url(#term-grad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 58H58" stroke="url(#term-grad)" strokeWidth="3" strokeLinecap="round" className="animate-pulse" />
    </svg>
  );
}

/**
 * 💎 4. Événements, Drops VIP & Live Shopping (Trophée Collector 3D)
 */
export function GlassAdminEventIcon({ className = '', size = 36 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_12px_var(--accent-glow)] transition-all duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="trophy-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="50%" stopColor="#FF7A00" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
      </defs>
      {/* Coupe du Trophée en Verre Or */}
      <path
        d="M28 22H72V42C72 54 62 64 50 64C38 64 28 54 28 42V22Z"
        fill="url(#trophy-gold)"
        opacity="0.9"
      />
      {/* Anses Latérales */}
      <path d="M28 30H18C15 30 15 44 28 44" stroke="#FFD700" strokeWidth="3" />
      <path d="M72 30H82C85 30 85 44 72 44" stroke="#FFD700" strokeWidth="3" />
      {/* Pied et Socle */}
      <path d="M50 64V76M36 78H64" stroke="#FFD700" strokeWidth="4" strokeLinecap="round" />
      {/* Étoile Scintillante Centrée */}
      <path d="M50 30L53 37L60 38L55 43L56 50L50 46L44 50L45 43L40 38L47 37L50 30Z" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * 🚩 5. Feature Flags & Pilotage à Chaud (Commutateur High-Tech)
 */
export function GlassAdminFlagsIcon({ className = '', size = 36 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_12px_var(--accent-glow)] transition-all duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="switch-track" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      {/* Rail du Commutateur */}
      <rect x="20" y="36" width="60" height="28" rx="14" fill="rgba(10, 10, 10, 0.7)" stroke="url(#switch-track)" strokeWidth="2.5" />
      {/* Curseur Tactile Lumineux (Position Activée) */}
      <circle cx="62" cy="50" r="10" fill="#00E5FF" className="shadow-[0_0_12px_#00E5FF]" />
      <circle cx="62" cy="50" r="4" fill="#FFFFFF" />
      {/* Drapeau de Pilotage */}
      <path d="M32 30V70" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 💰 6. Trésorerie, Commissions & Dons FHT (Coffre-Fort & Lingot 3D)
 */
export function GlassAdminFinancesIcon({ className = '', size = 36 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_12px_var(--accent-glow)] transition-all duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="safe-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FF7A00" />
        </linearGradient>
      </defs>
      {/* Coffre-Fort Numérique Verre Dépoli */}
      <rect x="22" y="26" width="56" height="48" rx="10" fill="rgba(10, 10, 10, 0.8)" stroke="url(#safe-grad)" strokeWidth="2.5" />
      {/* Cadran Cryptographique Tournant */}
      <circle cx="50" cy="50" r="14" fill="rgba(255, 215, 0, 0.15)" stroke="url(#safe-grad)" strokeWidth="2" />
      <circle cx="50" cy="50" r="5" fill="#FFD700" />
      <path d="M50 36V40M50 60V64M36 50H40M60 50H64" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
      {/* Fente Monétique Supérieure */}
      <rect x="36" y="20" width="28" height="4" rx="2" fill="#FFD700" />
    </svg>
  );
}

/**
 * 🧠 7. Cerveau IA Master & Fédération Télémétrique (Orbe Neurale 3D)
 */
export function GlassAdminAiIcon({ className = '', size = 36 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_12px_var(--accent-glow)] transition-all duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <radialGradient id="orb-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#9D00FF" />
          <stop offset="70%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#0A1F44" />
        </radialGradient>
      </defs>
      {/* Orbe Centrale Intelligente */}
      <circle cx="50" cy="50" r="28" fill="url(#orb-grad)" opacity="0.9" />
      {/* Anneaux de Réseau Neural Enlacés */}
      <ellipse cx="50" cy="50" rx="36" ry="14" stroke="#00E5FF" strokeWidth="2" transform="rotate(-30 50 50)" />
      <ellipse cx="50" cy="50" rx="36" ry="14" stroke="#9D00FF" strokeWidth="2" transform="rotate(30 50 50)" />
      {/* Cœur Quantique Scintillant */}
      <circle cx="50" cy="50" r="8" fill="#FFFFFF" className="animate-ping" />
    </svg>
  );
}

/**
 * 🚨 8. Console d'Incidents & Signalements SOS (Balise d'Alerte Holographique)
 */
export function GlassAdminIncidentsIcon({ className = '', size = 36 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_12px_rgba(239,68,68,0.5)] transition-all duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="alert-beacon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Ondes de Diffusion Radio/Holographique */}
      <path d="M22 30C12 40 12 60 22 70" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" className="animate-pulse" />
      <path d="M78 30C88 40 88 60 78 70" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" className="animate-pulse" />
      {/* Bouclier d'Alerte SOS */}
      <path
        d="M50 20L74 32V50C74 65 64 76 50 80C36 76 26 65 26 50V32L50 20Z"
        fill="url(#alert-beacon)"
        opacity="0.85"
      />
      {/* Point d'Exclamation d'Alerte */}
      <path d="M50 36V52" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="62" r="2.5" fill="#FFFFFF" />
    </svg>
  );
}
