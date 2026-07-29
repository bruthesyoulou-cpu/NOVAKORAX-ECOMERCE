'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Award, Gift, Star, ShieldCheck, Zap, ArrowUpRight } from 'lucide-react';

type FidelityRewardsTabProps = {
  isDarkMode: boolean;
};

export default function FidelityRewardsTab({ isDarkMode }: FidelityRewardsTabProps) {
  const [points, setPoints] = useState<number>(1450);
  const [claimedBonus, setClaimedBonus] = useState<boolean>(false);

  const handleClaimReward = (rewardName: string, cost: number) => {
    if (points >= cost) {
      setPoints(points - cost);
      setClaimedBonus(true);
      toast.success(`🎁 Récompense "${rewardName}" activée avec succès ! Profitez de votre avantage.`);
    } else {
      toast.error("❌ Points insuffisants pour réclamer cette récompense.");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Award size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">
              Programme de Fidélité & Avantages Pro
            </h3>
            <p className="text-xs text-slate-400">
              Réductions de commission et bonus gérés par l'IA Market & IA Master.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/20 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-mono font-black">
          <Sparkles size={16} className="text-[#FF7A00]" /> {points} Points Fidélité
        </div>
      </div>

      {/* Résumé du statut du vendeur */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="p-6 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Niveau Partenaire</span>
            <Star size={16} className="text-amber-400" fill="currentColor" />
          </div>
          <h4 className="text-xl font-black text-white uppercase">Vendeur Elite Pro</h4>
          <p className="text-[11px] text-emerald-400 font-bold">-2% supplémentaire sur les commissions</p>
        </div>

        <div className="p-6 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Indice de Réputation</span>
            <ShieldCheck size={16} className="text-[#00E5FF]" />
          </div>
          <h4 className="text-xl font-mono font-black text-[#00E5FF]">4.9 / 5.0</h4>
          <p className="text-[11px] text-slate-400">Basé sur 342 avis clients certifiés</p>
        </div>

        <div className="p-6 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Bonus Mensuel IA</span>
            <Zap size={16} className="text-[#FF7A00]" />
          </div>
          <h4 className="text-xl font-mono font-black text-[#FF7A00]">Actif</h4>
          <p className="text-[11px] text-slate-400">Visibilité boostée chaque week-end</p>
        </div>

      </div>

      {/* Liste des récompenses disponibles */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 space-y-6 backdrop-blur-xl shadow-2xl">
        <h4 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
          <Gift size={16} className="text-[#FF7A00]" /> Échangez vos points contre des avantages exclusifs
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">Réduction Commission</span>
              <h5 className="text-sm font-black text-white">-3% sur vos ventes pendant 7 jours</h5>
              <p className="text-xs text-slate-400">Idéal pour booster votre marge lors des gros volumes de commandes.</p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-xs font-mono font-bold text-amber-400">500 Points</span>
              <button
                onClick={() => handleClaimReward("Réduction 3% Commission", 500)}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase cursor-pointer transition-all shadow-md"
              >
                Échanger
              </button>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#FF7A00] uppercase font-bold">Visibilité VIP Market</span>
              <h5 className="text-sm font-black text-white">Mise en avant "Top Vendeur" sur la page d'accueil</h5>
              <p className="text-xs text-slate-400">Votre boutique épinglée en haut du catalogue officiel.</p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-xs font-mono font-bold text-amber-400">1000 Points</span>
              <button
                onClick={() => handleClaimReward("Visibilité VIP Market", 1000)}
                className="px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-orange-600 text-slate-950 font-black text-xs uppercase cursor-pointer transition-all shadow-md"
              >
                Échanger
              </button>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}