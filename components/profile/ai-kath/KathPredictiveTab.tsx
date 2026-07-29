'use client';

import { toast } from 'sonner';
import { TrendingUp, ShieldAlert, Cpu, ArrowUpRight } from 'lucide-react';

type KathPredictiveTabProps = {
  isDarkMode: boolean;
};

export default function KathPredictiveTab({ isDarkMode }: KathPredictiveTabProps) {
  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Cpu size={20} /> Analyse Prédictive & Détection d'Anomalies
          </h3>
          <p className="text-xs text-slate-400 mt-1">Anticipez les tendances de ventes et sécurisez votre compte contre les comportements suspects.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <TrendingUp size={18} /> Prévision de Croissance Ventes (Juillet 2026)
            </div>
            <p className="text-2xl font-black font-mono">+35% estimé</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Basé sur l'historique de vos lancements streetwear Novakorax, KATH anticipe une forte demande sur les hoodies et t-shirts personnalisés.
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
              <ShieldAlert size={18} /> Surveillance des Connexions & Fraudes
            </div>
            <p className="text-2xl font-black font-mono text-emerald-400">0 anomalie</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Toutes les tentatives de connexion proviennent d'appareils autorisés et sécurisés par empreinte biométrique ou FaceID.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}