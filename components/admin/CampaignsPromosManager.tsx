'use client';

import { useState } from 'react';
import { Tag } from 'lucide-react';

import PromoCodesAdmin from '@/components/admin/promos/PromoCodesAdmin';
import GroupBuysAdmin from '@/components/admin/promos/GroupBuysAdmin';
import GiveawaysAdmin from '@/components/admin/promos/GiveawaysAdmin';
import ConnectionProofMatrix from '@/components/admin/promos/ConnectionProofMatrix';

type CampaignsPromosManagerProps = {
  isDarkMode: boolean;
};

export default function CampaignsPromosManager({ isDarkMode }: CampaignsPromosManagerProps) {
  // Subtab navigation
  const [activeTab, setActiveTab] = useState<'promos' | 'group_buy' | 'raffles'>('promos');

  return (
    <div className={`p-4 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 sm:space-y-8 transition-colors duration-500 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête avec BADGE DE SYNCHRONISATION */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3 flex-1">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Tag size={28} />
          </div>
          <div>
            <h3 className="text-base sm:text-xl font-black uppercase tracking-wider">Gestion des Campagnes & Promos</h3>
            <p className="text-xs text-slate-400">Générez des réductions dynamiques et suivez l'impact sur le Market.</p>
            <div className="mt-2 flex items-center">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ((o)) Base de données synchronisée
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Onglets internes */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'promos', label: 'Codes Promos' },
          { id: 'group_buy', label: 'Achat Groupé' },
          { id: 'raffles', label: 'Tirages au Sort (Raffles)' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id 
                ? 'bg-[#00E5FF] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.4)] border border-[#00E5FF]/40' 
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Integration de nos nouveaux sous-composants 100% connectés à Supabase */}
      <div className="space-y-6">
        {activeTab === 'promos' && <PromoCodesAdmin />}
        {activeTab === 'group_buy' && <GroupBuysAdmin />}
        {activeTab === 'raffles' && <GiveawaysAdmin />}
      </div>

      {/* MATRIX DE PREUVE FORMELLE DIRECTEMENT DANS L'UI (Nouvelle Règle) */}
      <div className="mt-12 pt-8 border-t border-white/10">
        <ConnectionProofMatrix />
      </div>

    </div>
  );
}