'use client';

import React from 'react';
import { 
  GlassAdminVendorIcon, 
  GlassAdminDeliveryIcon, 
  GlassAdminAiIcon, 
  GlassAdminEventIcon 
} from '@/components/admin/icons/AdminGlassmorphicIcons';
import { useTranslation } from '@/providers/GlobalAppProvider';

export type WorkspaceRole = 'home' | 'client' | 'vendeur' | 'livreur';

interface WorkspaceSwitcherCardsProps {
  userRole: WorkspaceRole;
  onRoleChange: (role: WorkspaceRole) => void;
  isDarkMode?: boolean;
  onTripleClickAdmin?: () => void;
}

/**
 * 🌐 1. Hub Central Icon (Orbe / Boussole Holographique 3D en verre dépoli)
 */
export function GlassHubCentralIcon({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_4px_10px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110">
      <defs>
        <radialGradient id="compass-orb" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#9D00FF" />
          <stop offset="70%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#0A1F44" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="32" fill="url(#compass-orb)" opacity="0.85" />
      <ellipse cx="50" cy="50" rx="38" ry="12" stroke="#00E5FF" strokeWidth="2.5" transform="rotate(-25 50 50)" />
      <polygon points="50,22 57,45 50,78 43,45" fill="#FF7A00" />
      <polygon points="50,22 57,45 50,50" fill="#FFD700" />
      <circle cx="50" cy="50" r="5" fill="#FFFFFF" className="animate-ping" />
    </svg>
  );
}

/**
 * 🛍️ 2. Espace Client Icon (Sac Shopping de Luxe 3D Cuir & Or)
 */
export function GlassClientSpaceIcon({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_4px_10px_rgba(0,229,255,0.4)] transition-transform duration-300 group-hover:scale-110">
      <defs>
        <linearGradient id="bag-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FF7A00" />
        </linearGradient>
      </defs>
      {/* Sac Shopping Haute Couture 3D */}
      <rect x="22" y="32" width="56" height="50" rx="12" fill="rgba(10, 15, 30, 0.85)" stroke="url(#bag-gold-grad)" strokeWidth="3" />
      {/* Anses du Sac en Or Mettalisé */}
      <path d="M36 32V22C36 16 42 12 50 12C58 12 64 16 64 22V32" stroke="url(#bag-gold-grad)" strokeWidth="3.5" strokeLinecap="round" />
      {/* Sceau de Marque Novakorax */}
      <circle cx="50" cy="56" r="10" fill="url(#bag-gold-grad)" />
      <path d="M46 56L49 59L55 53" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function WorkspaceSwitcherCards({
  userRole,
  onRoleChange,
  isDarkMode = true,
  onTripleClickAdmin,
}: WorkspaceSwitcherCardsProps) {
  const { t } = useTranslation();

  const workspaces = [
    {
      id: 'home' as WorkspaceRole,
      title: 'Hub Central', // We can add these to DICTIONARY if needed, or just hardcode as the prompt only required specific keys.
      subtitle: 'Accueil & 4 Cartes',
      badge: 'Master',
      icon: <GlassHubCentralIcon size={32} />,
      activeGlow: 'from-purple-500/20 via-purple-500/10 to-blue-500/10 border-purple-400/80 shadow-[0_0_25px_rgba(168,85,247,0.3)]',
    },
    {
      id: 'client' as WorkspaceRole,
      title: t('nav_market') === 'nav_market' ? 'Espace Client' : t('nav_market'),
      subtitle: 'Market & Social',
      badge: 'VIP Client',
      icon: <GlassClientSpaceIcon size={32} />,
      activeGlow: 'from-[#00E5FF]/20 via-[#00E5FF]/10 to-blue-500/10 border-[#00E5FF]/80 shadow-[0_0_25px_rgba(0,229,255,0.3)]',
    },
    {
      id: 'vendeur' as WorkspaceRole,
      title: 'Espace Vendeur',
      subtitle: 'Boutique & Stocks',
      badge: 'Vendeur Pro',
      icon: <GlassAdminVendorIcon size={32} />,
      activeGlow: 'from-[#FF7A00]/20 via-[#FF7A00]/10 to-amber-500/10 border-[#FF7A00]/80 shadow-[0_0_25px_rgba(255,122,0,0.3)]',
    },
    {
      id: 'livreur' as WorkspaceRole,
      title: 'Espace Livreur',
      subtitle: 'Tournées & Terrain',
      badge: 'Flotte Live',
      icon: <GlassAdminDeliveryIcon size={32} />,
      activeGlow: 'from-emerald-500/20 via-cyan-500/10 to-teal-500/10 border-emerald-400/80 shadow-[0_0_25px_rgba(16,185,129,0.3)]',
    },
  ];

  return (
    <div className="space-y-3 w-full select-none">
      {/* En-tête avec titre et badge de rôle actif */}
      <div className="flex items-center justify-between px-1">
        <h3 
          onClick={onTripleClickAdmin}
          className={`text-xs sm:text-sm font-black uppercase tracking-wider font-mono cursor-pointer transition-colors ${
            isDarkMode ? 'text-slate-400 hover:text-[#00E5FF]' : 'text-slate-600 hover:text-[#FF7A00]'
          }`}
          title="Triple-clic pour l'accès administrateur"
        >
          Espaces de travail :
        </h3>
        <span className="text-[10px] sm:text-xs font-mono font-bold px-3 py-1 rounded-full border bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/30 shadow-[0_0_12px_var(--accent-glow)]">
          Espace actif : <b className="uppercase font-black">{userRole === 'home' ? 'Hub Central' : userRole}</b>
        </span>
      </div>

      {/* Grille 2x2 sur Mobile compact et 4 Colonnes sur Desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5 w-full">
        {workspaces.map((ws) => {
          const isActive = userRole === ws.id;

          return (
            <button
              key={ws.id}
              onClick={() => onRoleChange(ws.id)}
              className={`group p-3.5 sm:p-4 lg:p-5 rounded-2xl sm:rounded-3xl border text-left transition-all duration-300 cursor-pointer flex items-center justify-between relative overflow-hidden backdrop-blur-xl ${
                isActive
                  ? `bg-gradient-to-r ${ws.activeGlow} scale-[1.02] z-10`
                  : isDarkMode 
                    ? 'bg-neutral-900/70 border-white/10 hover:border-white/25 hover:bg-neutral-800/80 text-white shadow-lg' 
                    : 'bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white text-slate-900 shadow-md'
              }`}
            >
              <div className="flex items-center gap-2.5 sm:gap-3.5 relative z-10">
                {/* Icône 3D Glassmorphic */}
                <div className={`p-2 sm:p-2.5 rounded-2xl border transition-transform duration-300 group-hover:scale-110 ${
                  isActive 
                    ? 'bg-black/30 border-white/20 shadow-inner' 
                    : isDarkMode ? 'bg-black/20 border-white/10' : 'bg-slate-100 border-slate-200'
                }`}>
                  {ws.icon}
                </div>

                {/* Titre & Sous-titre à haute lisibilité */}
                <div>
                  <h4 className={`text-xs sm:text-sm font-black tracking-wide ${
                    isDarkMode ? 'text-white' : 'text-slate-900'
                  }`}>
                    {ws.title}
                  </h4>
                  <p className={`text-[10px] sm:text-xs mt-0.5 font-medium ${
                    isDarkMode ? 'text-slate-400 group-hover:text-slate-200' : 'text-slate-600 group-hover:text-slate-900'
                  }`}>
                    {ws.subtitle}
                  </p>
                </div>
              </div>

              {/* Petit indicateur visuel actif */}
              {isActive && (
                <div className="hidden sm:block w-2 h-2 rounded-full bg-[var(--accent-primary)] animate-ping mr-1 shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
