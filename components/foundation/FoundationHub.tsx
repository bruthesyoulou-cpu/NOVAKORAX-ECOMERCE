'use client';

import { useState, useEffect } from 'react';
import { Heart, Flame, Award, ShieldCheck, Sparkles, Store, Database, Trophy, Bell, Box, Vote } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

// Imports des sous-modules de la Fondation HT
import CharityFeed from './CharityFeed';
import DonationSpace from './DonationSpace';
import MemberStatus from './MemberStatus';
import BlockchainTransparencyHub from './BlockchainTransparencyHub';
import GamifiedCampaignsHub from './GamifiedCampaignsHub';
import ImpactNotificationsHub from './ImpactNotificationsHub';
import Solidarity3DLaunchpad from './Solidarity3DLaunchpad';
import KarmaGovernanceVoting from './KarmaGovernanceVoting';

type FoundationHubProps = {
  isDarkMode: boolean;
};

export default function FoundationHub({ isDarkMode }: FoundationHubProps) {
  const [activeTab, setActiveTab] = useState<'feed' | 'donate' | 'status' | 'blockchain' | 'gamification' | 'notifications' | 'launchpad' | 'governance'>('feed');
  const [foundationData, setFoundationData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadFoundationData = async () => {
      try {
        const { data, error } = await supabase.rpc('get_foundation_portal_data');
        if (!error && data && isMounted) {
          setFoundationData(data);
        }
      } catch (err) {
        // Fallback muet pour éviter les erreurs de build
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadFoundationData();
    return () => { isMounted = false; };
  }, []);

  const tabs = [
    { id: 'feed', label: 'Fil Caritatif', icon: Flame, desc: 'Actualités & IA FHT' },
    { id: 'donate', label: 'Espace de Dons (2%)', icon: Heart, desc: 'Paiements & Micro-dons' },
    { id: 'blockchain', label: 'Traçabilité Blockchain', icon: Database, desc: 'Registre public & Hash TX' },
    { id: 'launchpad', label: 'Launchpad 3D', icon: Box, desc: 'WebXR & Projets 3D' },
    { id: 'governance', label: 'Vote Gouvernance', icon: Vote, desc: 'Décisions par Karma' },
    { id: 'gamification', label: 'Campagnes & Gamification', icon: Trophy, desc: 'Classement & Récompenses' },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-fadeIn pb-16 text-white">
      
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
              Actions humanitaires (Saly/Mbour), Launchpad 3D, et Démocratie par Korax Karma.
            </p>
          </div>
        </div>
      </div>

      {/* Barre de Navigation des Onglets de la Fondation */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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
                <h5 className="text-[11px] font-black text-white leading-snug">{tab.label}</h5>
                <p className="text-[9px] text-slate-400 truncate">{tab.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Affichage Dynamique du Sous-Module Actif */}
      <div className="pt-2">
        {loading ? (
           <div className="p-8 text-center text-slate-400 animate-pulse text-sm">Chargement cryptographique des données de la fondation...</div>
        ) : (
          <>
            {activeTab === 'feed' && <CharityFeed isDarkMode={isDarkMode} data={foundationData?.feed} />}
            {activeTab === 'donate' && <DonationSpace isDarkMode={isDarkMode} data={foundationData?.donations} />}
            {activeTab === 'blockchain' && <BlockchainTransparencyHub isDarkMode={isDarkMode} data={foundationData?.blockchain} />}
            {activeTab === 'launchpad' && <Solidarity3DLaunchpad isDarkMode={isDarkMode} data={foundationData?.launchpad} />}
            {activeTab === 'governance' && <KarmaGovernanceVoting isDarkMode={isDarkMode} proposals={foundationData?.proposals} />}
            {activeTab === 'gamification' && <GamifiedCampaignsHub isDarkMode={isDarkMode} />}
          </>
        )}
      </div>

    </div>
  );
}