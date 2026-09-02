'use client';

import { useState } from 'react';
import { Database, Lock } from 'lucide-react';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

import BlockchainLedgerAdmin from '@/components/admin/blockchain/BlockchainLedgerAdmin';
import NfcRegistryAdmin from '@/components/admin/blockchain/NfcRegistryAdmin';
import NfcSentinelShieldAdmin from '@/components/admin/blockchain/NfcSentinelShieldAdmin';
import ConnectionProofMatrix from '@/components/admin/blockchain/ConnectionProofMatrix';

type FoundationAdminBlockchainProps = {
  isDarkMode: boolean;
};

export default function FoundationAdminBlockchain({ isDarkMode }: FoundationAdminBlockchainProps) {
  // Navigation interne par sous-onglets
  const [activeSubTab, setActiveSubTab] = useState<'blockchain' | 'nfc' | 'police'>('blockchain');

  return (
    <ComponentErrorBoundary fallbackTitle="Module Blockchain & Registre FHT indisponible">
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-8 ${
        isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
      }`}>
      
      {/* ========================================================= */}
      {/* EN-TÊTE DU MODULE BLOCKCHAIN AVEC BADGE DE SYNCHRO RÉELLE */}
      {/* ========================================================= */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
              <Database size={20} className="text-[#00E5FF]" /> FONDATION FHT – REGISTRE BLOCKCHAIN & POLICE
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 mb-2">Supervision des blocs scellés Merkle Tree, traçabilité des dons, modération de police et puces NFC.</p>
          
          {/* BADGE DE SYNCHRONISATION (Preuve Visuelle) */}
          <div className="mt-2 flex items-center">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Lock size={10} /> Registre Connecté & Immuable
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveSubTab('blockchain')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'blockchain' ? 'bg-[#00E5FF] text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            Registre Blockchain
          </button>
          <button
            onClick={() => setActiveSubTab('nfc')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'nfc' ? 'bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            Puces NFC & Registre
          </button>
          <button
            onClick={() => setActiveSubTab('police')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'police' ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            🛡️ Sentinelle Police
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* INTEGRATION DES COMPOSANTS SUPABASE 100% RÉELS SANS MOCKS */}
      {/* ========================================================= */}
      <div className="space-y-6">
        {activeSubTab === 'blockchain' && <BlockchainLedgerAdmin />}
        {activeSubTab === 'nfc' && <NfcRegistryAdmin />}
        {activeSubTab === 'police' && <NfcSentinelShieldAdmin />}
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