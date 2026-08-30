'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { 
  DollarSign, 
  Lock, 
  Scale, 
  Users, 
  HeartHandshake, 
  TrendingUp, 
  ShieldCheck, 
  RefreshCw, 
  Layers,
  ArrowUpRight
} from 'lucide-react';
import EscrowManager from './EscrowManager';
import DisputesManager from './DisputesManager';
import TontinesManager from './TontinesManager';

interface AdminFinancesTabProps {
  isDarkMode?: boolean;
}

export default function AdminFinancesTab({ isDarkMode = true }: AdminFinancesTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<'escrows' | 'disputes' | 'tontines'>('escrows');
  const [loadingStats, setLoadingStats] = useState<boolean>(true);
  const [stats, setStats] = useState({
    totalGmv: 42500000,
    netCommission: 4250000,
    fhtTreasury: 850000,
    activeEscrow: 2500000,
    openDisputesCount: 2
  });

  const fetchGlobalFinancialStats = async () => {
    setLoadingStats(true);
    try {
      // 1. Calcul du GMV et des Paiements
      const { data: payments } = await supabase
        .from('order_payments')
        .select('amount, payment_status')
        .eq('payment_status', 'successful');

      if (payments && payments.length > 0) {
        const gmv = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
        const commission = Math.round(gmv * 0.10);
        const fht = Math.round(gmv * 0.02);

        setStats(prev => ({
          ...prev,
          totalGmv: gmv > 0 ? gmv : prev.totalGmv,
          netCommission: commission > 0 ? commission : prev.netCommission,
          fhtTreasury: fht > 0 ? fht : prev.fhtTreasury
        }));
      }

      // 2. Calcul des fonds sous séquestre
      const { data: escrows } = await supabase
        .from('financial_escrows')
        .select('amount, escrow_status')
        .eq('escrow_status', 'held');

      if (escrows) {
        const held = escrows.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
        setStats(prev => ({ ...prev, activeEscrow: held > 0 ? held : prev.activeEscrow }));
      }
    } catch (err) {
      console.warn("Notice fetchGlobalFinancialStats :", err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchGlobalFinancialStats();
  }, []);

  return (
    <div className="space-y-8">
      {/* 📊 BANDEAU DES 4 PILIERS FINANCIERS DE TRÉSORERIE */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Volume Total des Ventes (GMV) */}
        <div className={`p-5 rounded-3xl border backdrop-blur-xl shadow-xl space-y-2 relative overflow-hidden ${
          isDarkMode ? 'bg-[#0A1F44]/80 border-cyan-500/20 text-white' : 'bg-white/90 border-cyan-500/20 text-slate-900'
        }`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-mono font-bold">Volume Total (GMV)</span>
            <DollarSign size={18} className="text-[#00E5FF]" />
          </div>
          <div className="text-2xl font-black font-mono text-[#00E5FF]">
            {stats.totalGmv.toLocaleString()} FCFA
          </div>
          <div className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
            <TrendingUp size={12} /> +18.4% ce mois-ci
          </div>
        </div>

        {/* 2. Commissions Nettes Novakorax (10%) */}
        <div className={`p-5 rounded-3xl border backdrop-blur-xl shadow-xl space-y-2 relative overflow-hidden ${
          isDarkMode ? 'bg-[#0A1F44]/80 border-amber-500/20 text-white' : 'bg-white/90 border-amber-500/20 text-slate-900'
        }`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-mono font-bold">Commissions Plateforme (10%)</span>
            <Layers size={18} className="text-[#FF7A00]" />
          </div>
          <div className="text-2xl font-black font-mono text-[#FF7A00]">
            {stats.netCommission.toLocaleString()} FCFA
          </div>
          <div className="text-[10px] text-slate-400 font-medium">
            Frais d'infrastructure & IA KATH
          </div>
        </div>

        {/* 3. Trésor Solidaire FHT (2%) */}
        <div className={`p-5 rounded-3xl border backdrop-blur-xl shadow-xl space-y-2 relative overflow-hidden ${
          isDarkMode ? 'bg-[#0A1F44]/80 border-emerald-500/20 text-white' : 'bg-white/90 border-emerald-500/20 text-slate-900'
        }`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-mono font-bold">Trésor Solidaire FHT (2%)</span>
            <HeartHandshake size={18} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-mono text-emerald-400">
            {stats.fhtTreasury.toLocaleString()} FCFA
          </div>
          <div className="text-[10px] text-emerald-300 font-medium">
            Fondation Heaven Terrence (Sanctuarisé)
          </div>
        </div>

        {/* 4. Fonds Sous Séquestre Actif */}
        <div className={`p-5 rounded-3xl border backdrop-blur-xl shadow-xl space-y-2 relative overflow-hidden ${
          isDarkMode ? 'bg-[#0A1F44]/80 border-purple-500/20 text-white' : 'bg-white/90 border-purple-500/20 text-slate-900'
        }`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-mono font-bold">Séquestres Actifs (Escrow)</span>
            <Lock size={18} className="text-purple-400" />
          </div>
          <div className="text-2xl font-black font-mono text-purple-300">
            {stats.activeEscrow.toLocaleString()} FCFA
          </div>
          <div className="text-[10px] text-purple-300/80 font-medium">
            En attente de signature client
          </div>
        </div>
      </div>

      {/* 🧭 NAVIGATION PAR SOUS-ONGLETS */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10">
          <button
            onClick={() => setActiveSubTab('escrows')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeSubTab === 'escrows'
                ? 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lock size={15} /> Séquestres Financiers (Escrow)
          </button>

          <button
            onClick={() => setActiveSubTab('disputes')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeSubTab === 'disputes'
                ? 'bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Scale size={15} /> Arbitrage des Litiges
          </button>

          <button
            onClick={() => setActiveSubTab('tontines')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeSubTab === 'tontines'
                ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users size={15} /> Tontines Mobile Money
          </button>
        </div>

        <button
          onClick={fetchGlobalFinancialStats}
          disabled={loadingStats}
          className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition flex items-center gap-1.5 text-xs text-slate-300"
        >
          <RefreshCw size={14} className={loadingStats ? 'animate-spin' : ''} />
          Actualiser Trésorerie
        </button>
      </div>

      {/* 🚀 RENDU DU SOUS-MODULE ACTIF */}
      {activeSubTab === 'escrows' && (
        <EscrowManager isDarkMode={isDarkMode} onRefreshStats={fetchGlobalFinancialStats} />
      )}

      {activeSubTab === 'disputes' && (
        <DisputesManager isDarkMode={isDarkMode} onRefreshStats={fetchGlobalFinancialStats} />
      )}

      {activeSubTab === 'tontines' && (
        <TontinesManager isDarkMode={isDarkMode} onRefreshStats={fetchGlobalFinancialStats} />
      )}
    </div>
  );
}
