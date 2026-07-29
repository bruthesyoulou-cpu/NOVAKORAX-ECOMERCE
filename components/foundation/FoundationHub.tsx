'use client';

import { useState } from 'react';
import { Heart, Flame, Award, ShieldCheck, Sparkles, Store, Database, Trophy, Bell } from 'lucide-react';

// Imports des sous-modules de la Fondation HT
import CharityFeed from './CharityFeed';
import DonationSpace from './DonationSpace';
import MemberStatus from './MemberStatus';
import BlockchainTransparencyHub from './BlockchainTransparencyHub';
import GamifiedCampaignsHub from './GamifiedCampaignsHub';
import ImpactNotificationsHub from './ImpactNotificationsHub';

type FoundationHubProps = {
  isDarkMode: boolean;
};

export default function FoundationHub({ isDarkMode }: FoundationHubProps) {
  const [activeTab, setActiveTab] = useState<'feed' | 'donate' | 'status' | 'blockchain' | 'gamification' | 'notifications'>('feed');

  const tabs = [
    { id: 'feed', label: 'Fil Caritatif', icon: Flame, desc: 'Actualités & IA FHT' },
    { id: 'donate', label: 'Espace de Dons', icon: Heart, desc: 'Paiements & Micro-dons' },
    { id: 'status', label: 'Statut & Ambassadeur', icon: Award, desc: 'Badges & Avantages' },
    { id: 'blockchain', label: 'Traçabilité Blockchain', icon: Database, desc: 'Registre public & Hash TX' },
    { id: 'gamification', label: 'Campagnes & Gamification', icon: Trophy, desc: 'Classement & Récompenses' },
    { id: 'notifications', label: "Notifications d'Impact", icon: Bell, desc: 'Alertes live & Activité' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fadeIn pb-16 text-white">
      
      {/* En-tête Principal du Hub Fondation HT */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Heart size={30} className="fill-[#FF7A00]/20" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black uppercase tracking-wider">Heaven Terrence Foundation (FHT)</h2>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] uppercase">
                Solidaire & Transparent ✓
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Actions humanitaires, campagnes solidaires et gouvernance intelligente par l'IA Master.
            </p>
          </div>
        </div>
      </div>

      {/* Barre de Navigation des Onglets de la Fondation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-2 flex flex-col justify-between ${
                isActive
                  ? 'bg-[#0E244E] border-[#FF7A00] shadow-[0_0_20px_rgba(255,122,0,0.3)] scale-[1.02]'
                  : 'bg-black/80 border-white/10 hover:border-white/30 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon size={20} className={isActive ? 'text-[#FF7A00]' : 'text-slate-400'} />
                {isActive && <span className="w-2 h-2 rounded-full bg-[#FF7A00] animate-pulse" />}
              </div>
              <div className="space-y-0.5">
                <h5 className="text-xs font-black text-white leading-snug">{tab.label}</h5>
                <p className="text-[10px] text-slate-400 truncate">{tab.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Affichage Dynamique du Sous-Module Actif */}
      <div className="pt-2">
        {activeTab === 'feed' && <CharityFeed isDarkMode={isDarkMode} />}
        {activeTab === 'donate' && <DonationSpace isDarkMode={isDarkMode} />}
        {activeTab === 'status' && <MemberStatus isDarkMode={isDarkMode} />}
        {activeTab === 'blockchain' && <BlockchainTransparencyHub isDarkMode={isDarkMode} />}
        {activeTab === 'gamification' && <GamifiedCampaignsHub isDarkMode={isDarkMode} />}
        {activeTab === 'notifications' && <ImpactNotificationsHub isDarkMode={isDarkMode} />}
      </div>

    </div>
  );
}