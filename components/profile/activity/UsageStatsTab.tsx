'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { BarChart3, Clock, Calendar, Activity, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { TelemetryTracker } from '@/lib/analytics/telemetryTracker';

type UsageStatsTabProps = {
  isDarkMode: boolean;
};

export default function UsageStatsTab({ isDarkMode }: UsageStatsTabProps) {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');
  const [liveStats, setLiveStats] = useState({ sessionTimeSeconds: 15220, interactionsCount: 124 });

  useEffect(() => {
    const tracker = TelemetryTracker.getInstance();
    
    // Tracer l'accès de l'onglet
    tracker.logInteraction('system');

    const interval = setInterval(() => {
      const stats = tracker.getStats();
      setLiveStats({
        sessionTimeSeconds: 15220 + stats.sessionTimeSeconds,
        interactionsCount: 124 + stats.interactionsCount
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <BarChart3 size={20} /> Statistiques d'Utilisation Globales
            </h3>
            <p className="text-xs text-slate-400 mt-1">Analyse détaillée de votre engagement et de vos interactions sur la plateforme Novakorax.</p>
          </div>
          
          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
            {(['week', 'month', 'year'] as const).map((range) => (
              <button
                key={range}
                onClick={() => {
                  setTimeRange(range);
                  toast.success(`Affichage des statistiques : ${range === 'week' ? 'Semaine' : range === 'month' ? 'Mois' : 'Année'}`);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                  timeRange === range ? 'bg-[#00E5FF] text-slate-950 font-black shadow-[0_0_10px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
                }`}
              >
                {range === 'week' ? '7 Jours' : range === 'month' ? '30 Jours' : '1 An'}
              </button>
            ))}
          </div>
        </div>

        {/* Grille des statistiques clés */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-mono uppercase">Temps passé</span>
              <Clock size={16} className="text-[#00E5FF]" />
            </div>
            <p className="text-xl font-black text-white font-mono">
              {Math.floor(liveStats.sessionTimeSeconds / 3600)}h {Math.floor((liveStats.sessionTimeSeconds % 3600) / 60)}m {liveStats.sessionTimeSeconds % 60}s
            </p>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <ArrowUpRight size={12} /> Télémétrie active
            </span>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-mono uppercase">Connexions</span>
              <Calendar size={16} className="text-[#FF7A00]" />
            </div>
            <p className="text-2xl font-black text-white font-mono">58 fois</p>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <ArrowUpRight size={12} /> Quotidien régulier
            </span>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-mono uppercase">Commandes / Ventes</span>
              <ShoppingBag size={16} className="text-purple-400" />
            </div>
            <p className="text-2xl font-black text-white font-mono">19 articles</p>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <ArrowUpRight size={12} /> +22% de croissance
            </span>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-mono uppercase">Interactions IA</span>
              <Activity size={16} className="text-[#00E5FF]" />
            </div>
            <p className="text-2xl font-black text-white font-mono">{liveStats.interactionsCount} requêtes</p>
            <span className="text-[10px] text-[#00E5FF] font-mono">Assisté par KATH</span>
          </div>

        </div>

      </div>

    </div>
  );
}