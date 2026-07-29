'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Sparkles, Zap, Check, Clock, Crown, ArrowUpRight, RefreshCw } from 'lucide-react';

type SubscriptionsTabProps = {
  isDarkMode: boolean;
};

export default function SubscriptionsTab({ isDarkMode }: SubscriptionsTabProps) {
  const [currentPlan, setCurrentPlan] = useState<'basic' | 'pro' | 'premium'>('pro');
  const [isAutoRenewActive, setIsAutoRenewActive] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleUpgrade = (planName: 'basic' | 'pro' | 'premium') => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setCurrentPlan(planName);
      toast.success(`🎉 Abonnement mis à jour avec succès vers la formule ${planName.toUpperCase()} !`);
    }, 1000);
  };

  const toggleAutoRenew = () => {
    setIsAutoRenewActive(!isAutoRenewActive);
    toast.info(isAutoRenewActive ? "Renouvellement automatique désactivé par l'IA." : "Renouvellement automatique activé avec rappels IA.");
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête de la Card Subscriptions */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Crown size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">
              Gestion des Abonnements Vendeurs
            </h3>
            <p className="text-xs text-slate-400">
              Supervisé par l'IA Market & IA Master Heaven Terrence (Période d'essai active).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
          <Clock size={14} className="text-emerald-400" /> Essai 14 jours en cours
        </div>
      </div>

      {/* Statut de l'abonnement actuel */}
      <div className="p-6 rounded-3xl bg-black/80 border border-white/10 space-y-4 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Formule Active</span>
            <h4 className="text-xl font-black uppercase text-[#FF7A00] flex items-center gap-2">
              Abonnement {currentPlan.toUpperCase()} <Sparkles size={16} className="text-[#00E5FF]" />
            </h4>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-400">Renouvellement automatique</p>
              <p className="text-[11px] font-mono text-emerald-400">{isAutoRenewActive ? 'Actif (Géré par IA)' : 'Désactivé'}</p>
            </div>
            <button
              onClick={toggleAutoRenew}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                isAutoRenewActive ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-white/5 border-white/10 text-slate-400'
              }`}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* Grille des offres d'abonnement */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          
          {/* Plan Basic */}
          <div className={`p-5 rounded-2xl border transition-all space-y-4 ${
            currentPlan === 'basic' ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10'
          }`}>
            <div className="flex justify-between items-center">
              <h5 className="text-xs font-black uppercase tracking-wider text-white">Basic</h5>
              {currentPlan === 'basic' && <span className="text-[9px] font-mono bg-cyan-500 text-slate-950 font-bold px-2 py-0.5 rounded-full">Actuel</span>}
            </div>
            <p className="text-xl font-mono font-black text-[#00E5FF]">15 000 FCFA <span className="text-[10px]">/mo</span></p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Catalogue de base</li>
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Support standard</li>
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Commission standard</li>
            </ul>
            <button
              onClick={() => handleUpgrade('basic')}
              disabled={isLoading || currentPlan === 'basic'}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-all cursor-pointer disabled:opacity-50"
            >
              {currentPlan === 'basic' ? 'Formule active' : 'Sélectionner'}
            </button>
          </div>

          {/* Plan Pro */}
          <div className={`p-5 rounded-2xl border transition-all relative space-y-4 ${
            currentPlan === 'pro' ? 'bg-[#0E244E] border-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.3)]' : 'bg-white/5 border-white/10'
          }`}>
            <div className="absolute -top-2.5 right-3 px-2.5 py-0.5 bg-[#FF7A00] text-slate-950 text-[8px] font-black uppercase rounded-full">Recommandé</div>
            <div className="flex justify-between items-center">
              <h5 className="text-xs font-black uppercase tracking-wider text-white">Pro / Business</h5>
              {currentPlan === 'pro' && <span className="text-[9px] font-mono bg-[#FF7A00] text-slate-950 font-bold px-2 py-0.5 rounded-full">Actuel</span>}
            </div>
            <p className="text-xl font-mono font-black text-[#FF7A00]">35 000 FCFA <span className="text-[10px]">/mo</span></p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Catalogue illimité</li>
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Fil média & IA Market</li>
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Commission réduite (-1%)</li>
            </ul>
            <button
              onClick={() => handleUpgrade('pro')}
              disabled={isLoading || currentPlan === 'pro'}
              className="w-full py-2.5 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 shadow-md"
            >
              {currentPlan === 'pro' ? 'Formule active' : 'Passer au Pro'}
            </button>
          </div>

          {/* Plan Premium */}
          <div className={`p-5 rounded-2xl border transition-all space-y-4 ${
            currentPlan === 'premium' ? 'bg-[#0E244E] border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)]' : 'bg-white/5 border-white/10'
          }`}>
            <div className="flex justify-between items-center">
              <h5 className="text-xs font-black uppercase tracking-wider text-white">Premium</h5>
              {currentPlan === 'premium' && <span className="text-[9px] font-mono bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full">Actuel</span>}
            </div>
            <p className="text-xl font-mono font-black text-amber-400">75 000 FCFA <span className="text-[10px]">/mo</span></p>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Visibilité maximale VIP</li>
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Support prioritaire 24/7</li>
              <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Taux de commission minimal</li>
            </ul>
            <button
              onClick={() => handleUpgrade('premium')}
              disabled={isLoading || currentPlan === 'premium'}
              className="w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 shadow-md"
            >
              {currentPlan === 'premium' ? 'Formule active' : 'Passer au Premium'}
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}