'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { TrendingUp, DollarSign, ShoppingCart, Users, Sparkles, ShieldCheck, Download, RefreshCw, BarChart3, PieChart } from 'lucide-react';

type VendorAnalyticsProps = {
  isDarkMode: boolean;
};

export default function VendorAnalytics({ isDarkMode }: VendorAnalyticsProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '12m'>('30d');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshData = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("📊 Données analytiques actualisées par l'IA Master !");
    }, 1000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête de la Card VendorAnalytics */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <BarChart3 size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">
              Vendor Analytics – Performances & IA Master
            </h3>
            <p className="text-xs text-slate-400">
              Suivi en temps réel des revenus, commissions et conversion des boutiques partenaires.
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
            onClick={handleRefreshData}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#00E5FF] transition-all cursor-pointer border border-white/10"
            title="Rafraîchir les données"
          >
            <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Grille des KPIs (Indicateurs Clés de Performance) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Chiffre d'Affaires Global</span>
            <DollarSign size={18} className="text-[#00E5FF]" />
          </div>
          <h4 className="text-2xl font-mono font-black text-white">4 850 000 <span className="text-xs text-[#00E5FF]">FCFA</span></h4>
          <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <TrendingUp size={12} /> +18.4% par rapport à la période préc.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Commandes Validées</span>
            <ShoppingCart size={18} className="text-[#FF7A00]" />
          </div>
          <h4 className="text-2xl font-mono font-black text-white">342 <span className="text-xs text-[#FF7A00]">Ventes</span></h4>
          <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <TrendingUp size={12} /> +12% de conversion
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Commissions Prélevées</span>
            <PieChart size={18} className="text-amber-400" />
          </div>
          <h4 className="text-2xl font-mono font-black text-white">339 500 <span className="text-xs text-amber-400">FCFA</span></h4>
          <p className="text-[10px] text-slate-400 font-mono">Basé sur les taux (5% à 12%)</p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Indice de Fiabilité IA</span>
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>
          <h4 className="text-2xl font-mono font-black text-emerald-400">99.8%</h4>
          <p className="text-[10px] text-slate-400">Zéro anomalie détectée</p>
        </div>

      </div>

      {/* Section Graphique & Analyse détaillée de l'IA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Visualisation des Revenus */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-black/80 border border-white/10 space-y-6 backdrop-blur-xl shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
              <TrendingUp size={16} className="text-[#00E5FF]" /> Évolution des Ventes & Abonnements
            </h4>
            <span className="text-[10px] font-mono text-slate-400">Mise à jour en direct</span>
          </div>

          {/* Simulation visuelle de barres graphiques */}
          <div className="h-60 w-full flex items-end justify-between gap-3 pt-8 pb-2 px-2 border-b border-white/10">
            {[45, 60, 35, 80, 65, 90, 75, 95, 85, 100, 70, 90].map((height, idx) => (
              <div key={idx} className="w-full flex flex-col items-center gap-2 h-full justify-end group">
                <div 
                  style={{ height: `${height}%` }} 
                  className="w-full bg-gradient-to-t from-[#00E5FF]/40 to-[#FF7A00] rounded-t-xl transition-all duration-500 group-hover:brightness-125 shadow-[0_0_15px_rgba(0,229,255,0.2)]"
                />
                <span className="text-[9px] font-mono text-slate-500">S{idx + 1}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
            <span>Période analysée : <strong>{timeRange}</strong></span>
            <button 
              onClick={() => toast.success("📥 Rapport analytique PDF exporté avec succès.")}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all cursor-pointer flex items-center gap-2"
            >
              <Download size={14} /> Exporter le Rapport IA
            </button>
          </div>
        </div>

        {/* Recommandations IA Master */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0E244E]/90 to-black border border-[#FF7A00]/40 space-y-4 backdrop-blur-xl shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-[#FF7A00] uppercase">
              <Sparkles size={16} /> Recommandations IA Master
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              L'analyse comportementale de vos clients indique une forte demande sur les articles de type <strong>Streetwear & Tech</strong> le weekend.
            </p>
            <div className="p-3 rounded-2xl bg-black/50 border border-white/10 space-y-1">
              <span className="text-[10px] font-mono text-[#00E5FF]">CONSEIL STRATÉGIQUE :</span>
              <p className="text-[11px] text-slate-300">Passez au forfait supérieur (Pro/Premium) pour réduire votre commission de 2% et booster votre visibilité.</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold text-center">
            Statut : Boutique hautement performante
          </div>
        </div>

      </div>

    </div>
  );
}