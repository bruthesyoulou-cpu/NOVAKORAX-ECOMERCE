'use client';

import { Award, TrendingUp, Clock, HeartHandshake, CheckCircle } from 'lucide-react';

type DeliveryStatsPanelProps = {
  isDarkMode: boolean;
};

export default function DeliveryStatsPanel({ isDarkMode }: DeliveryStatsPanelProps) {
  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Award size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Statistiques & Badge Livreur Fiable</h4>
            <p className="text-[11px] text-slate-400">Performances synchronisées avec le Panel Admin & la Fondation FHT</p>
          </div>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-black uppercase flex items-center gap-1.5">
          <Award size={14} /> Badge Fiable 🌟
        </div>
      </div>

      {/* Grille des statistiques clés */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Total Livraisons</span>
          <p className="text-xl font-black text-white flex items-center gap-2">
            <CheckCircle size={18} className="text-emerald-400" /> 148
          </p>
          <p className="text-[10px] text-emerald-400 font-mono">+12% cette semaine</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Temps Moyen</span>
          <p className="text-xl font-black text-[#00E5FF] flex items-center gap-2">
            <Clock size={18} /> 22 min
          </p>
          <p className="text-[10px] text-cyan-400 font-mono">Optimisé par IA</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Satisfaction Client</span>
          <p className="text-xl font-black text-amber-400 flex items-center gap-2">
            <TrendingUp size={18} /> 4.9/5
          </p>
          <p className="text-[10px] text-amber-300 font-mono">Basé sur 94 avis</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Micro-dons FHT</span>
          <p className="text-xl font-black text-rose-400 flex items-center gap-2">
            <HeartHandshake size={18} /> 148
          </p>
          <p className="text-[10px] text-rose-300 font-mono">Validés à chaque course</p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-500/10 via-purple-500/10 to-transparent border border-rose-500/30 flex items-center gap-3">
        <HeartHandshake size={20} className="text-rose-400 shrink-0" />
        <p className="text-xs text-slate-300">
          <strong className="text-rose-400 uppercase">Impact Solidaire :</strong> Chaque livraison validée déclenche automatiquement un micro-don solidaire pour la <span className="text-white font-bold">Fondation Heaven Terrence (FHT)</span>.
        </p>
      </div>

    </div>
  );
}