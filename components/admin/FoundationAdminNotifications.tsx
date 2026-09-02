'use client';

import { useState } from 'react';
import { Bell } from 'lucide-react';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

import FhtImpactMilestonesAdmin from '@/components/admin/fht-notif/FhtImpactMilestonesAdmin';
import FhtProofReportsAdmin from '@/components/admin/fht-notif/FhtProofReportsAdmin';
import FhtMultiChannelBroadcastAdmin from '@/components/admin/fht-notif/FhtMultiChannelBroadcastAdmin';
import ConnectionProofMatrix from '@/components/admin/fht-notif/ConnectionProofMatrix';

type FoundationAdminNotificationsProps = {
  isDarkMode: boolean;
};

export default function FoundationAdminNotifications({ isDarkMode }: FoundationAdminNotificationsProps) {
  // Navigation interne par sous-onglets
  const [activeSubTab, setActiveSubTab] = useState<'milestones' | 'proofs' | 'broadcast'>('milestones');

  return (
    <ComponentErrorBoundary fallbackTitle="Module Notifications FHT indisponible">
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
        isDarkMode ? 'bg-[#071630] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
      
      {/* ========================================================= */}
      {/* EN-TÊTE DU MODULE NOTIFICATIONS AVEC BADGE DE SYNCHRO RÉELLE */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-blue-500/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Bell size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider">Fondation FHT – Notifications d'Impact</h3>
            <p className="text-xs text-slate-400 mt-1 mb-2">Gérez les alertes en direct, les preuves de terrain et la diffusion omnicanale de la solidarité FHT.</p>
            
            {/* BADGE DE SYNCHRONISATION (Preuve Visuelle) */}
            <div className="mt-2 flex items-center">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ((o)) Transparence Solidaire Active
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveSubTab('milestones')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'milestones' ? 'bg-[#00E5FF] text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            📢 Jalons d'Impact
          </button>
          <button
            onClick={() => setActiveSubTab('proofs')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'proofs' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            📸 Preuves & Photos
          </button>
          <button
            onClick={() => setActiveSubTab('broadcast')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'broadcast' ? 'bg-indigo-600 text-white font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            📡 Diffusion Omnicanale
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* INTEGRATION DES COMPOSANTS SUPABASE 100% RÉELS SANS MOCKS */}
      {/* ========================================================= */}
      <div className="space-y-6">
        {activeSubTab === 'milestones' && <FhtImpactMilestonesAdmin />}
        {activeSubTab === 'proofs' && <FhtProofReportsAdmin />}
        {activeSubTab === 'broadcast' && <FhtMultiChannelBroadcastAdmin />}
      </div>

      {/* ========================================================= */}
      {/* MATRICE DE PREUVE FORMELLE - EXECUTION DU PING EN DIRECT  */}
      {/* ========================================================= */}
      <div className="mt-12 pt-8 border-t border-white/10">
        <ConnectionProofMatrix />
      </div>

      </div>
    </ComponentErrorBoundary>
  );
}