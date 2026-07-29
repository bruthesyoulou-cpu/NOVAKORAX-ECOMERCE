'use client';

import { Sparkles, TrendingUp, Zap, BarChart3 } from 'lucide-react';

type HistoryAnalyticsAIProps = {
  isDarkMode: boolean;
};

export default function HistoryAnalyticsAI({ isDarkMode }: HistoryAnalyticsAIProps) {
  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Sparkles size={20} /> Analyses & Insights IA KATH
          </h3>
          <p className="text-xs text-slate-400 mt-1">Rapports comportementaux et prédictions automatiques de votre activité.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <TrendingUp size={16} className="text-[#00E5FF]" /> Fréquence d'Achat
          </div>
          <h4 className="text-2xl font-black text-[#00E5FF] font-mono">+34%</h4>
          <p className="text-[10px] text-slate-400">Augmentation ce trimestre</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <Zap size={16} className="text-[#FF7A00]" /> Indice d'Engagement
          </div>
          <h4 className="text-2xl font-black text-[#FF7A00] font-mono">Niveau Expert</h4>
          <p className="text-[10px] text-slate-400">Basé sur vos interactions</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <BarChart3 size={16} className="text-emerald-400" /> Score de Fidélité
          </div>
          <h4 className="text-2xl font-black text-emerald-400 font-mono">92 / 100</h4>
          <p className="text-[10px] text-emerald-400">Éligible au rang Platine</p>
        </div>

      </div>

      <div className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <Sparkles size={14} /> Recommandation personnalisée de KATH
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed">
          "Votre profil indique une forte synergie entre la gestion de votre boutique Streetwear et vos commandes régulières. Pensez à activer le boost de visibilité trimestriel pour maximiser vos ventes."
        </p>
      </div>

    </div>
  );
}