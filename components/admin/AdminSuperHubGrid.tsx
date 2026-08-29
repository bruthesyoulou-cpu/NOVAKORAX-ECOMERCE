'use client';

import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { 
  GlassAdminVendorIcon, 
  GlassAdminDeliveryIcon, 
  GlassAdminReleaseIcon, 
  GlassAdminEventIcon, 
  GlassAdminFlagsIcon, 
  GlassAdminFinancesIcon, 
  GlassAdminAiIcon, 
  GlassAdminIncidentsIcon 
} from '@/components/admin/icons/AdminGlassmorphicIcons';

interface AdminSection {
  id: number;
  title: string;
  icon: string;
  desc: string;
  badge?: string;
}

interface AdminSuperHubGridProps {
  sections: AdminSection[];
  onSelectSection: (id: number) => void;
  isDarkMode?: boolean;
}

export default function AdminSuperHubGrid({
  sections,
  onSelectSection,
  isDarkMode = true,
}: AdminSuperHubGridProps) {

  // Fonction de sélection dynamique de l'icône 3D Glassmorphic par ID ou type de module
  const render3DIcon = (id: number, fallbackEmoji: string) => {
    switch (id) {
      case 1:  // Rôles & Permissions
      case 4:  // Notifications
      case 7:  // Paramètres Globaux
      case 21: // Contrôle Total Admin
        return <GlassAdminFlagsIcon size={40} />;

      case 2:  // Audit & Historique
      case 3:  // Automatisation
      case 24: // Télémétrie & Matériel
        return <GlassAdminReleaseIcon size={40} />;

      case 5:  // Monitoring Live
      case 6:  // Intégrations
      case 22: // Novakorax Delivery
        return <GlassAdminDeliveryIcon size={40} />;

      case 8:  // IA KATH Admin
      case 9:  // Mode Holographique
      case 12: // Panel IA Master
      case 15: // IA Prédictive & Proactive
        return <GlassAdminAiIcon size={40} />;

      case 10: // Hub Vendeur (Validation)
      case 23: // Stocks & Commandes
        return <GlassAdminVendorIcon size={40} />;

      case 11: // Hub Vendeur (Dashboard)
      case 14: // Fondation FHT
      case 16: // Blockchain FHT
        return <GlassAdminFinancesIcon size={40} />;

      case 13: // Campagnes & Promos
      case 17: // Gamification FHT
      case 20: // Korax Score & Karma
        return <GlassAdminEventIcon size={40} />;

      case 18: // Notif. Impact FHT
      case 19: // Sécurité Avancée
        return <GlassAdminIncidentsIcon size={40} />;

      default:
        return <span className="text-3xl filter drop-shadow-[0_0_10px_var(--accent-glow)]">{fallbackEmoji}</span>;
    }
  };

  return (
    <div className="grid gap-5 w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {sections.map((section) => {
        return (
          <div
            key={section.id}
            onClick={() => onSelectSection(section.id)}
            className={`group relative p-6 rounded-3xl border backdrop-blur-xl cursor-pointer transition-all duration-500 transform hover:-translate-y-1.5 hover:scale-[1.02] flex flex-col justify-between h-full select-none shadow-xl ${
              isDarkMode
                ? 'bg-[#0E244E]/50 border-white/10 text-white hover:border-[var(--accent-primary)] hover:bg-[#0E244E]/80 hover:shadow-[0_0_30px_var(--accent-glow)]'
                : 'bg-white/90 border-slate-200 text-slate-900 hover:border-[#FF7A00] hover:bg-white hover:shadow-[0_10px_30px_rgba(255,122,0,0.15)]'
            }`}
            style={{
              boxShadow: isDarkMode 
                ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)' 
                : '0 8px 32px 0 rgba(31, 38, 135, 0.07)'
            }}
          >
            {/* Effet de lueur d'accentuation en arrière-plan */}
            <div className="absolute -top-12 -right-12 w-28 h-28 rounded-full bg-[var(--accent-primary)] opacity-0 group-hover:opacity-15 blur-2xl transition-opacity duration-500 pointer-events-none" />

            <div className="space-y-4 relative z-10">
              {/* En-tête de Carte : Icône 3D et Badge ID */}
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-2xl bg-black/20 border border-white/10 shadow-inner group-hover:border-[var(--accent-primary)]/50 transition-colors">
                  {render3DIcon(section.id, section.icon)}
                </div>
                
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[10px] font-mono font-black px-2.5 py-0.5 rounded-full border border-white/15 bg-white/5 text-slate-400 group-hover:text-[var(--accent-primary)] group-hover:border-[var(--accent-primary)]/40 transition-all">
                    MODULE #{section.id.toString().padStart(2, "0")}
                  </span>
                  {section.badge && (
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30 animate-pulse">
                      {section.badge}
                    </span>
                  )}
                </div>
              </div>

              {/* Titre du Module */}
              <h3 className="text-sm font-black uppercase tracking-wider text-orange-500 group-hover:text-[var(--accent-primary)] transition-colors duration-300">
                {section.title}
              </h3>

              {/* Description */}
              <p className={`text-xs leading-relaxed font-medium ${isDarkMode ? 'text-slate-400 group-hover:text-slate-200' : 'text-slate-600 group-hover:text-slate-900'} transition-colors`}>
                {section.desc}
              </p>
            </div>

            {/* Pied de Carte : Bouton d'accès interactif */}
            <div className="pt-5 mt-4 border-t border-white/10 flex justify-between items-center relative z-10">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest flex items-center gap-1">
                <Sparkles size={12} className="text-[#00E5FF] group-hover:rotate-45 transition-transform duration-500" />
                Novakorax OS
              </span>

              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-black uppercase tracking-wider transition-all duration-300 shadow-md ${
                  isDarkMode 
                    ? 'border-white/10 bg-black/40 text-[var(--accent-primary)] group-hover:border-[var(--accent-primary)] group-hover:bg-[var(--accent-primary)] group-hover:text-slate-950 shadow-black/50' 
                    : 'border-orange-500/20 bg-orange-500/10 text-orange-600 group-hover:bg-orange-500 group-hover:text-white'
                }`}
              >
                <span>Accéder</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
