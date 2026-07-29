'use client';

import { toast } from 'sonner';
import { Lightbulb, ShieldCheck, CreditCard, BarChart3, CheckCircle2 } from 'lucide-react';

type KathRecommendationsTabProps = {
  isDarkMode: boolean;
};

export default function KathRecommendationsTab({ isDarkMode }: KathRecommendationsTabProps) {
  const recommendations = [
    { id: 1, category: 'Sécurité', title: 'Renouvellement des clés API', desc: 'Vos clés de développement actives depuis 30 jours peuvent être tournées pour plus de sécurité.', icon: ShieldCheck, color: 'text-[#00E5FF]', bg: 'bg-[#00E5FF]/10' },
    { id: 2, category: 'Paiement', title: 'Optimisation du portefeuille', desc: 'Activez la double validation pour vos retraits de fonds sur Novakorax.', icon: CreditCard, color: 'text-[#FF7A00]', bg: 'bg-[#FF7A00]/10' },
    { id: 3, category: 'Activité', title: 'Pic de trafic détecté', desc: 'Programmez vos publications streetwear entre 18h et 21h pour maximiser l’engagement.', icon: BarChart3, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Lightbulb size={20} /> Centre de Recommandations Intelligentes
          </h3>
          <p className="text-xs text-slate-400 mt-1">Conseils sur-mesure générés par KATH pour optimiser votre écosysterme.</p>
        </div>

        <div className="space-y-3">
          {recommendations.map((rec) => {
            const Icon = rec.icon;
            return (
              <div key={rec.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#00E5FF]/40 transition-all">
                <div className="flex items-start gap-3">
                  <div className={`p-3 rounded-xl ${rec.bg} ${rec.color} mt-0.5`}>
                    <Icon size={20} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold">{rec.title}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-white/10 text-slate-300">
                        {rec.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{rec.desc}</p>
                  </div>
                </div>
                <button
                  onClick={() => toast.success(`Recommandation "${rec.title}" appliquée avec succès !`)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_10px_rgba(0,229,255,0.3)] flex items-center gap-1.5 whitespace-nowrap"
                >
                  <CheckCircle2 size={14} /> Appliquer
                </button>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}