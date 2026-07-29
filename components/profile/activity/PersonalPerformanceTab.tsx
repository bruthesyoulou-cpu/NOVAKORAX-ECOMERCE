'use client';

import { toast } from 'sonner';
import { TrendingUp, Award, Zap, Target, ArrowUpRight } from 'lucide-react';

type PersonalPerformanceTabProps = {
  isDarkMode: boolean;
};

export default function PersonalPerformanceTab({ isDarkMode }: PersonalPerformanceTabProps) {
  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <TrendingUp size={20} /> Performances Personnelles & Croissance
          </h3>
          <p className="text-xs text-slate-400 mt-1">Indicateurs de performance et positionnement au sein de la communauté Novakorax.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
              <Award size={18} /> Classement Communautaire
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-black font-mono">Top 2% <span className="text-xs text-slate-400 font-sans font-normal">des vendeurs actifs</span></p>
              <p className="text-xs text-slate-300">Votre taux de satisfaction client s'élève à 99.4% sur l'ensemble de vos livraisons streetwear.</p>
            </div>
            <button
              onClick={() => toast.info("Comparaison sociale : vous surperformez la moyenne de 85% des utilisateurs.")}
              className="text-xs text-[#00E5FF] hover:underline font-bold cursor-pointer pt-2 flex items-center gap-1"
            >
              Voir la comparaison sociale <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00]">
              <Target size={18} /> Objectifs & Engagement
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>Objectif Mensuel (Ventes)</span>
                <span className="text-[#FF7A00] font-bold">88%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] w-[88%]" />
              </div>
              <p className="text-[11px] text-slate-300 pt-1">Plus que 3 commandes pour valider le bonus exclusif "Creator Platine".</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}