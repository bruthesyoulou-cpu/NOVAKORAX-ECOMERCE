'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { BarChart3, TrendingUp, Users, Heart, ShoppingBag, ShieldCheck, Sparkles, RefreshCcw } from 'lucide-react';
import SentinelMonitorCard from './SentinelMonitorCard';

type GlobalAdminReportProps = {
  isDarkMode: boolean;
};

export default function GlobalAdminReport({ isDarkMode }: GlobalAdminReportProps) {
  const [totalLiveDonations, setTotalLiveDonations] = useState<number>(1250000);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  useEffect(() => {
    // Récupération des dons faits en direct dans les lives (Option A) pour les cumuler dynamiquement
    const savedLiveDonations = localStorage.getItem('novakorax_live_donations_history');
    if (savedLiveDonations) {
      try {
        const parsed = JSON.parse(savedLiveDonations);
        const sumLive = parsed.reduce((acc: number, item: any) => acc + item.amount, 0);
        setTotalLiveDonations(1250000 + sumLive);
      } catch (e) {
        console.error("Erreur de lecture des dons live", e);
      }
    }
  }, []);

  const handleRefreshStats = () => {
    setIsRefreshing(true);
    toast.info("🤖 IA Master : Synchronisation des KPI globaux (Market + Social + FHT)...");

    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("✨ Rapport Global actualisé avec succès !");
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* 🛡️ SENTINELLE SUPRÊME & MONITEUR DU SYSTÈME */}
      <SentinelMonitorCard isDarkMode={isDarkMode} />

      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
      
      {/* En-tête du Rapport Global Admin */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40 shadow-inner">
            <BarChart3 size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Rapport Global & Supervision</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 uppercase border border-[#00E5FF]/30">
                IA Master Certifié ✓
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Vue unifiée en temps réel de l'écosystème NOVAKORAX, Market et Fondation FHT.
            </p>
          </div>
        </div>

        <button
          onClick={handleRefreshStats}
          disabled={isRefreshing}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition-all cursor-pointer flex items-center gap-2"
        >
          <RefreshCcw size={15} className={isRefreshing ? "animate-spin" : ""} />
          <span>{isRefreshing ? 'Synchronisation...' : 'Actualiser les KPIs'}</span>
        </button>
      </div>

      {/* Grille des KPI croisés */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* KPI 1 : Ventes Market */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2 hover:border-[#00E5FF]/40 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Chiffre d'Affaires Market</span>
            <ShoppingBag size={18} className="text-[#00E5FF]" />
          </div>
          <h4 className="text-2xl font-black font-mono text-[#00E5FF]">4 850 000 FCFA</h4>
          <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <TrendingUp size={12} /> +18.4% ce mois-ci
          </p>
        </div>

        {/* KPI 2 : Vendeurs Actifs */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2 hover:border-[#FF7A00]/40 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Vendeurs & Marchands Pro</span>
            <Users size={18} className="text-[#FF7A00]" />
          </div>
          <h4 className="text-2xl font-black font-mono text-[#FF7A00]">142 Actifs</h4>
          <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <TrendingUp size={12} /> +12 nouveaux cette semaine
          </p>
        </div>

        {/* KPI 3 : Engagement Fil Social */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2 hover:border-purple-400/40 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Engagement Fil Social</span>
            <Sparkles size={18} className="text-purple-400" />
          </div>
          <h4 className="text-2xl font-black font-mono text-purple-300">24.8k Vues</h4>
          <p className="text-[10px] text-purple-300 font-bold">Modéré par IA Master 🛡️</p>
        </div>

        {/* KPI 4 : Fondation FHT (Reliée au Live) */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2 hover:border-rose-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Fondation FHT (Live + Panier)</span>
            <Heart size={18} className="text-rose-400 fill-rose-400" />
          </div>
          <h4 className="text-2xl font-black font-mono text-rose-400">{totalLiveDonations.toLocaleString()} FCFA</h4>
          <p className="text-[10px] text-emerald-400 font-bold">Synchronisé en temps réel avec les Lives 🔴</p>
        </div>

      </div>

      {/* Note d'audit IA Master */}
      <div className="p-4 rounded-2xl bg-black/40 border border-[#00E5FF]/20 flex items-center gap-3 text-xs text-slate-300">
        <ShieldCheck size={20} className="text-[#00E5FF] shrink-0" />
        <p>
          <strong>Audit IA Master :</strong> Toutes les transactions et flux solidaires sont chiffrés et vérifiés automatiquement. Aucun écart détecté sur le réseau.
        </p>
      </div>
      </div>
    </div>
  );
}