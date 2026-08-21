'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Key, Eye, History, Sparkles, Sliders, ArrowRight, Smartphone } from 'lucide-react';
import MultiChannelSecurityTab from '@/components/profile/advanced/MultiChannelSecurityTab';
import ApiKeysTab from '@/components/profile/advanced/ApiKeysTab';
import PrivacySettingsTab from '@/components/profile/advanced/PrivacySettingsTab';
import SecurityHistoryTab from '@/components/profile/advanced/SecurityHistoryTab';
import AdvancedSmartAI from '@/components/profile/advanced/AdvancedSmartAI';
import GlobalAppSettingsHub from '@/components/profile/settings/GlobalAppSettingsHub';
import DevicePermissionsTab from '@/components/profile/advanced/DevicePermissionsTab';

type AdvancedOptionsHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onNavigateToSection?: (sectionId: number) => void;
  onToggleDarkMode?: () => void;
};

export default function AdvancedOptionsHub({ isDarkMode, onBack, onNavigateToSection, onToggleDarkMode }: AdvancedOptionsHubProps) {
  const [activeTab, setActiveTab] = useState<'security' | 'apikeys' | 'privacy' | 'history' | 'ai' | 'globals' | 'permissions'>('security');

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      {/* En-tête du Hub */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-3">
            <ShieldCheck size={28} /> Hub Options Avancées & Sécurité
          </h2>
          <p className="text-xs text-slate-400 mt-1">Sécurité multi-canal biométrique, gestion des clés API, confidentialité, IA et paramètres globaux.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-xs px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">Retour</button>
        </div>
      </div>

      {/* Navigation par onglets internes (avec l'onglet Paramètres Globaux ajouté) */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'security', label: 'Sécurité Multi-Canal', icon: ShieldCheck },
          { id: 'permissions', label: 'Permissions Appareil', icon: Smartphone },
          { id: 'apikeys', label: 'Clés API & Intégrations', icon: Key },
          { id: 'privacy', label: 'Confidentialité Avancée', icon: Eye },
          { id: 'history', label: 'Historique de Sécurité', icon: History },
          { id: 'ai', label: 'IA KATH & Badge', icon: Sparkles },
          { id: 'globals', label: 'Paramètres Globaux', icon: Sliders },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Affichage conditionnel des sous-onglets (Intégration propre de GlobalAppSettingsHub) */}
      <div className="space-y-6">
        {activeTab === 'security' && <MultiChannelSecurityTab isDarkMode={isDarkMode} />}
        {activeTab === 'permissions' && <DevicePermissionsTab isDarkMode={isDarkMode} />}
        {activeTab === 'apikeys' && <ApiKeysTab isDarkMode={isDarkMode} />}
        {activeTab === 'privacy' && <PrivacySettingsTab isDarkMode={isDarkMode} />}
        {activeTab === 'history' && <SecurityHistoryTab isDarkMode={isDarkMode} />}
        {activeTab === 'ai' && <AdvancedSmartAI isDarkMode={isDarkMode} />}
        {activeTab === 'globals' && (
          <GlobalAppSettingsHub 
            isDarkMode={isDarkMode} 
            onToggleDarkMode={onToggleDarkMode || (() => {})} 
          />
        )}
      </div>

      {/* Liens transversaux vers les cartes reliées (Support, Paiement, Adresse, Identité) */}
      <div className="border-t border-white/10 pt-6 flex flex-wrap gap-3">
        {onNavigateToSection && (
          <>
            <button
              onClick={() => {
                onNavigateToSection(5);
                toast.info("Redirection vers le Support...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>🛟 Assistance en cas de clé compromise</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(4);
                toast.info("Redirection vers Paiement & Fidélité...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>💳 Sécurité des transactions de paiement</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(6);
                toast.info("Redirection vers la Card Adresse...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📍 Sécuriser les données de livraison</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(1);
                toast.info("Redirection vers l'Identité Visuelle...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>🎨 Gérer l'Identité Visuelle</span> <ArrowRight size={12} />
            </button>
          </>
        )}
      </div>

    </div>
  );
}