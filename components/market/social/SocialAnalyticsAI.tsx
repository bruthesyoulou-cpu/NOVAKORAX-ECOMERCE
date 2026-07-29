'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { BarChart3, TrendingUp, Sparkles, Eye, ShoppingBag, Target, ArrowUpRight, Cpu, RefreshCw } from 'lucide-react';

type SocialAnalyticsAIProps = {
  isDarkMode: boolean;
  vendorPlan?: 'basic' | 'pro' | 'premium';
};

export default function SocialAnalyticsAI({ isDarkMode, vendorPlan = 'pro' }: SocialAnalyticsAIProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '12m'>('30d');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("📊 Analyses Social Commerce actualisées par l'IA Market !");
    }, 1000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <BarChart3 size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">
              Social Analytics & Impact Ventes IA
            </h3>
            <p className="text-xs text-slate-400">
              Mesure de l'impact des publications multimédia sur votre chiffre d'affaires.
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
                  timeRange === range ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FF7A00] transition-all cursor-pointer border border-white/10"
          >
            <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Grille des KPIs de performance sociale */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Vues Globales Médias</span>
            <Eye size={18} className="text-[#00E5FF]" />
          </div>
          <h4 className="text-2xl font-mono font-black text-white">48 200</h4>
          <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <TrendingUp size={12} /> +34.2% ce mois
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Achats Directs (Social)</span>
            <ShoppingBag size={18} className="text-[#FF7A00]" />
          </div>
          <h4 className="text-2xl font-mono font-black text-white">1 850 000 <span className="text-xs text-[#FF7A00]">FCFA</span></h4>
          <p className="text-[10px] text-slate-400 font-mono">Taux de conversion : 6.8%</p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Format le plus rentable</span>
            <Sparkles size={18} className="text-amber-400" />
          </div>
          <h4 className="text-xl font-mono font-black text-amber-400">Vidéos & Reels</h4>
          <p className="text-[10px] text-slate-400">ROI supérieur de 45%</p>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 space-y-2 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Recommandation IA</span>
            <Cpu size={18} className="text-purple-400" />
          </div>
          <h4 className="text-xl font-mono font-black text-purple-400">Actif</h4>
          <p className="text-[10px] text-slate-400">Optimisation automatique des posts</p>
        </div>

      </div>

      {/* Section Recommandations IA Market par Catégorie de Produit */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 space-y-6 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
            <Target size={16} className="text-[#00E5FF]" /> IA Market : Recommandations de Formats par Catégorie
          </h4>
          <span className="text-[10px] font-mono text-cyan-400">Algorithme d'optimisation pro</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[10px] font-mono text-[#FF7A00] uppercase font-bold">Mode & Vêtements</span>
            <h5 className="text-sm font-black text-white">Image AR & Essai Virtuel</h5>
            <p className="text-xs text-slate-400">Les clients achètent 3x plus lorsqu'ils peuvent tester le vêtement en réalité augmentée.</p>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[10px] font-mono text-amber-400 uppercase font-bold">Électronique & Tech</span>
            <h5 className="text-sm font-black text-white">Vidéos Démo & Reels</h5>
            <p className="text-xs text-slate-400">Une démonstration vidéo courte en mouvement lève tous les freins à l'achat technique.</p>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[10px] font-mono text-purple-400 uppercase font-bold">Produits Exclusifs / Drops</span>
            <h5 className="text-sm font-black text-white">Live Streaming API</h5>
            <p className="text-xs text-slate-400">Générez un sentiment d'urgence maximal lors des lancements de produits en direct.</p>
          </div>

        </div>
      </div>

    </div>
  );
}