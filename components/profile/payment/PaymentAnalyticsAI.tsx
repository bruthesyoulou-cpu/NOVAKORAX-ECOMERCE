'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { BarChart3, TrendingUp, DollarSign, PieChart, ShieldCheck, Download, RefreshCw, Sparkles, Cpu } from 'lucide-react';

type PaymentAnalyticsAIProps = {
  isDarkMode: boolean;
};

export default function PaymentAnalyticsAI({ isDarkMode }: PaymentAnalyticsAIProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '12m'>('30d');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("📊 Analyses financières de l'IA Market actualisées avec succès !");
    }, 1000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Cpu size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">
              Payment Analytics AI – Trésorerie Intelligente
            </h3>
            <p className="text-xs text-slate-400">
              Analyse prédictive des flux, abonnements et commissions supervisée par l'IA Market.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10 text-xs">
            {(['7d', '30d', '12m'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-lg uppercase font-mono font-bold transition-all cursor-pointer ${
                  timeRange === range ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#00E5FF] transition-all cursor-pointer border border-white/10"
          >
            <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Grille des KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Volume Global Traité</span>
            <DollarSign size={18} className="text-[#00E5FF]" />
          </div>
          <h4 className="text-2xl font-mono font-black text-white">8 450 000 <span className="text-xs text-[#00E5FF]">FCFA</span></h4>
          <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <TrendingUp size={12} /> +28.5% ce mois
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Commissions IA Market</span>
            <PieChart size={18} className="text-[#FF7A00]" />
          </div>
          <h4 className="text-2xl font-mono font-black text-white">591 500 <span className="text-xs text-[#FF7A00]">FCFA</span></h4>
          <p className="text-[10px] text-slate-400 font-mono">Taux moyen pondéré : 7%</p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Statut Abonnement</span>
            <Sparkles size={18} className="text-amber-400" />
          </div>
          <h4 className="text-2xl font-mono font-black text-amber-400">Actif (Pro)</h4>
          <p className="text-[10px] text-slate-400">14 jours d'essai validés</p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Indice de Fraude IA</span>
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>
          <h4 className="text-2xl font-mono font-black text-emerald-400">0.00%</h4>
          <p className="text-[10px] text-slate-400">Protection maximale active</p>
        </div>

      </div>

      {/* Section Graphique & Analyse Prédictive */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 p-6 rounded-3xl bg-black/80 border border-white/10 space-y-6 backdrop-blur-xl shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
              <TrendingUp size={16} className="text-[#00E5FF]" /> Projection des Encaissements ({timeRange})
            </h4>
            <span className="text-[10px] font-mono text-slate-400">Modèle IA Actif</span>
          </div>

          <div className="h-56 w-full flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-white/10">
            {[60, 75, 50, 90, 80, 100, 85, 110, 95, 90, 105, 120].map((val, idx) => (
              <div key={idx} className="w-full flex flex-col items-center gap-2 h-full justify-end group">
                <div 
                  style={{ height: `${val}%` }} 
                  className="w-full bg-gradient-to-t from-[#00E5FF]/40 to-[#FF7A00] rounded-t-xl transition-all duration-500 group-hover:scale-105"
                />
                <span className="text-[9px] font-mono text-slate-500">P{idx + 1}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button 
              onClick={() => toast.success("📥 Rapport d'analyse financière IA exporté.")}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-2"
            >
              <Download size={14} /> Exporter le Rapport IA
            </button>
          </div>
        </div>

        {/* Recommandations IA Market */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0E244E]/90 to-black border border-[#00E5FF]/40 space-y-4 backdrop-blur-xl shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-[#00E5FF] uppercase">
              <Cpu size={16} /> Insights IA Market
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Les modes de paiement par <strong>Mobile Money (Wave / Orange)</strong> représentent 78% de vos transactions validées ce mois-ci.
            </p>
            <div className="p-3 rounded-2xl bg-black/50 border border-white/10 space-y-1">
              <span className="text-[10px] font-mono text-[#FF7A00]">OPTIMISATION :</span>
              <p className="text-[11px] text-slate-300">Activez le renouvellement automatique pour sécuriser vos abonnements sans coupure.</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold text-center">
            Synchronisation Blockchain OK
          </div>
        </div>

      </div>

    </div>
  );
}