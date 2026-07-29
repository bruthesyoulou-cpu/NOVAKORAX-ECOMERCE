'use client';

import { Sparkles, Clock, CheckCircle2, ShieldAlert, BarChart3 } from 'lucide-react';

type SupportAnalyticsAIProps = {
  isDarkMode: boolean;
};

export default function SupportAnalyticsAI({ isDarkMode }: SupportAnalyticsAIProps) {
  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Sparkles size={20} /> Analyses & Statistiques Support IA
          </h3>
          <p className="text-xs text-slate-400 mt-1">Rapports de résolution et performances de prise en charge de vos requêtes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <Clock size={16} className="text-[#00E5FF]" /> Temps de Réponse Moyen
          </div>
          <h4 className="text-2xl font-black text-[#00E5FF] font-mono">4.2 min</h4>
          <p className="text-[10px] text-slate-400">Ultra-rapide (Priorité VIP)</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <CheckCircle2 size={16} className="text-emerald-400" /> Taux de Résolution
          </div>
          <h4 className="text-2xl font-black text-emerald-400 font-mono">100%</h4>
          <p className="text-[10px] text-emerald-400">3 sur 3 résolus ce mois-ci</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <ShieldAlert size={16} className="text-[#FF7A00]" /> Litiges en Cours
          </div>
          <h4 className="text-2xl font-black text-[#FF7A00] font-mono">0</h4>
          <p className="text-[10px] text-[#FF7A00]">Aucun litige actif</p>
        </div>

      </div>

      <div className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 space-y-2">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <Sparkles size={14} /> Diagnostic intelligent de KATH
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed">
          "Ton profil de vendeur actif bénéficie d'une assistance prioritaire 24/7. Tes questions fréquentes concernent principalement la configuration des boutiques : pense à consulter notre guide interactif sur l'API Novakorax."
        </p>
      </div>

    </div>
  );
}