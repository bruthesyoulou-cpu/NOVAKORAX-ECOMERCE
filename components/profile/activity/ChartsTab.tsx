'use client';

import { toast } from 'sonner';
import { LineChart, Download, BarChart2, TrendingUp } from 'lucide-react';

type ChartsTabProps = {
  isDarkMode: boolean;
};

export default function ChartsTab({ isDarkMode }: ChartsTabProps) {
  const handleExport = (format: 'PDF' | 'CSV') => {
    toast.success(`Exportation des statistiques au format ${format} réussie !`);
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <LineChart size={20} /> Graphiques & Évolution de l'Activité
            </h3>
            <p className="text-xs text-slate-400 mt-1">Visualisation graphique des performances et rapports d'activité exportables.</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => handleExport('CSV')}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download size={14} /> Export CSV
            </button>
            <button 
              onClick={() => handleExport('PDF')}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5 cursor-pointer"
            >
              <Download size={14} /> Export PDF
            </button>
          </div>
        </div>

        {/* Simulation graphique stylisée */}
        <div className="p-6 rounded-2xl border border-white/10 bg-black/30 space-y-6">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00E5FF]">Évolution Mensuelle du Chiffre d'Affaires & Commandes</h4>
            <span className="text-[10px] font-mono text-emerald-400">Juin - Juillet 2026</span>
          </div>

          <div className="h-48 flex items-end gap-3 pt-6 border-b border-white/10 pb-2">
            {[
              { month: 'Jan', height: '40%', value: '120k' },
              { month: 'Fév', height: '55%', value: '180k' },
              { month: 'Mar', height: '45%', value: '150k' },
              { month: 'Avr', height: '70%', value: '240k' },
              { month: 'Mai', height: '85%', value: '310k' },
              { month: 'Juin', height: '95%', value: '380k' },
              { month: 'Juil', height: '100%', value: '450k' },
            ].map((bar, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">{bar.value}</span>
                <div 
                  style={{ height: bar.height }} 
                  className="w-full rounded-t-xl bg-gradient-to-t from-[#00E5FF]/40 to-[#FF7A00] hover:brightness-125 transition-all cursor-pointer shadow-[0_0_10px_rgba(0,229,255,0.2)]" 
                />
                <span className="text-[10px] font-mono text-slate-400">{bar.month}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between text-xs text-slate-400">
            <span>Tendance globale : <strong className="text-emerald-400">+35% ce trimestre</strong></span>
            <span>Objectif annuel : <strong className="text-[#00E5FF]">En avance</strong></span>
          </div>
        </div>

      </div>

    </div>
  );
}