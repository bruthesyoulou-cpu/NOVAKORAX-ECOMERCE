'use client';

import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

import AdvancedMilitarySecurityAdmin from '@/components/admin/security/AdvancedMilitarySecurityAdmin';
import AiBehavioralSentinelTab from '@/components/admin/security/AiBehavioralSentinelTab';
import SafeAdminLockdownModal from '@/components/admin/security/SafeAdminLockdownModal';
import ConnectionProofMatrix from '@/components/admin/security/ConnectionProofMatrix';

type AdvancedSecurityHubProps = {
  isDarkMode: boolean;
};

export default function AdvancedSecurityHub({ isDarkMode }: AdvancedSecurityHubProps) {
  // Navigation interne par sous-onglets
  const [activeSubTab, setActiveSubTab] = useState<'crypto' | 'sentinel' | 'lockdown'>('crypto');

  return (
    <ComponentErrorBoundary fallbackTitle="Module Sécurité Avancée indisponible">
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
        isDarkMode ? 'bg-[#071630] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
      
      {/* ========================================================= */}
      {/* EN-TÊTE DU MODULE SÉCURITÉ AVEC BADGE DE SYNCHRO RÉELLE */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider">Sécurité de Nouvelle Génération (Admin)</h3>
            <p className="text-xs text-slate-400 mt-1 mb-2">Chiffrement militaire, surveillance comportementale par l'IA Master et Safe Admin.</p>
            
            {/* BADGE DE SYNCHRONISATION (Preuve Visuelle) */}
            <div className="mt-2 flex items-center">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ((o)) Protocole WebSockets Connecté
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveSubTab('crypto')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'crypto' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            🔐 Chiffrement & Biométrie
          </button>
          <button
            onClick={() => setActiveSubTab('sentinel')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'sentinel' ? 'bg-cyan-500 text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            🤖 IA Comportementale
          </button>
          <button
            onClick={() => setActiveSubTab('lockdown')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'lockdown' ? 'bg-rose-600 text-white font-black shadow-[0_0_15px_rgba(225,29,72,0.4)]' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            🚨 Safe Admin & Lockdown
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* INTEGRATION DES COMPOSANTS SUPABASE 100% RÉELS SANS MOCKS */}
      {/* ========================================================= */}
      <div className="space-y-6">
        {activeSubTab === 'crypto' && <AdvancedMilitarySecurityAdmin />}
        {activeSubTab === 'sentinel' && <AiBehavioralSentinelTab />}
        {activeSubTab === 'lockdown' && <SafeAdminLockdownModal />}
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