'use client';

import { toast } from 'sonner';
import { Zap, ShieldCheck, RefreshCw, Sparkles, Settings } from 'lucide-react';

type KathAutomationTabProps = {
  isDarkMode: boolean;
};

export default function KathAutomationTab({ isDarkMode }: KathAutomationTabProps) {
  const handleAutomate = (actionName: string) => {
    toast.success(`Action automatisée "${actionName}" exécutée par KATH avec succès !`);
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Zap size={20} /> Automatisation Intelligente & Actions Rapides
          </h3>
          <p className="text-xs text-slate-400 mt-1">Laissez KATH automatiser vos tâches récurrentes et sécuriser vos processus en un clic.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
              <ShieldCheck size={18} /> Validation Automatique Vendeur
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Vérifie et certifie automatiquement les nouveaux statuts de boutique sur Novakorax selon les critères de performance.
            </p>
            <button
              onClick={() => handleAutomate('Validation Vendeur')}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw size={14} /> Exécuter la vérification
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00]">
              <Settings size={18} /> Synchronisation des Mises à Jour
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Programme et déploie les mises à jour des clés de sécurité et des configurations API en arrière-plan.
            </p>
            <button
              onClick={() => handleAutomate('Mise à jour API')}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles size={14} /> Lancer la synchro
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}