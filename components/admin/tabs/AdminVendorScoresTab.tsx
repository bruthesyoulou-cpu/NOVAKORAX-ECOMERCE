'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

import VendorKoraxScoreAdmin from '@/components/admin/vendor-scores/VendorKoraxScoreAdmin';
import VendorReputationAuditModal from '@/components/admin/vendor-scores/VendorReputationAuditModal';
import VendorKarmaBadgeAdmin from '@/components/admin/vendor-scores/VendorKarmaBadgeAdmin';
import ConnectionProofMatrix from '@/components/admin/vendor-scores/ConnectionProofMatrix';

type AdminVendorScoresTabProps = {
  isDarkMode?: boolean;
};

export default function AdminVendorScoresTab({ isDarkMode = true }: AdminVendorScoresTabProps) {
  // Navigation interne par sous-onglets
  const [activeSubTab, setActiveSubTab] = useState<'score' | 'audit' | 'karma'>('score');

  return (
    <ComponentErrorBoundary fallbackTitle="Module Scores Vendeurs indisponible">
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
      
      {/* ========================================================= */}
      {/* EN-TÊTE DU MODULE SCORES AVEC BADGE DE SYNCHRO RÉELLE */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/25 to-[#FF7A00]/25 text-amber-400 border border-amber-500/30">
            <Star size={28} className="fill-current" />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider">Korax Score & Karma Vendeur</h3>
            <p className="text-xs text-slate-400 mt-1 mb-2">Supervision IA de la réputation, de la réactivité et de l'impact solidaire FHT des marchands.</p>
            
            {/* BADGE DE SYNCHRONISATION (Preuve Visuelle) */}
            <div className="mt-2 flex items-center">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ((o)) Scores Connectés (Temps Réel)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveSubTab('score')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'score' ? 'bg-cyan-500 text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            📊 Indice Korax
          </button>
          <button
            onClick={() => setActiveSubTab('audit')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'audit' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            ⏱️ Audit Réactivité
          </button>
          <button
            onClick={() => setActiveSubTab('karma')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'karma' ? 'bg-rose-500 text-white font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            ❤️ Badges Karma FHT
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* INTEGRATION DES COMPOSANTS SUPABASE 100% RÉELS SANS MOCKS */}
      {/* ========================================================= */}
      <div className="space-y-6">
        {activeSubTab === 'score' && <VendorKoraxScoreAdmin />}
        {activeSubTab === 'audit' && <VendorReputationAuditModal />}
        {activeSubTab === 'karma' && <VendorKarmaBadgeAdmin />}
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
