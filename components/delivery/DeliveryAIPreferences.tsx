'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bot, Sliders, Cpu, ShieldAlert, CheckCircle2 } from 'lucide-react';

type DeliveryAIPreferencesProps = {
  isDarkMode: boolean;
};

export default function DeliveryAIPreferences({ isDarkMode }: DeliveryAIPreferencesProps) {
  const [aiRouting, setAiRouting] = useState(true);
  const [autoAssignment, setAutoAssignment] = useState(true);
  const [ecoMode, setEcoMode] = useState(false);

  const handleSave = () => {
    toast.success("🤖 Paramètres IA Master enregistrés avec succès !");
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-purple-500/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Bot size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Paramètres & IA Master Logistique</h4>
            <p className="text-[11px] text-slate-400">Configuration des algorithmes d'optimisation des tournées livreurs</p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold uppercase">
          IA Active ⚡
        </span>
      </div>

      {/* Options de configuration */}
      <div className="space-y-4">
        
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu size={16} className="text-[#00E5FF]" /> Optimisation Automatique des Itinéraires
            </span>
            <p className="text-xs text-slate-400">Regroupe les livraisons par zone géographique pour réduire les délais de route.</p>
          </div>
          <input 
            type="checkbox" 
            checked={aiRouting} 
            onChange={() => setAiRouting(!aiRouting)}
            className="w-5 h-5 accent-[#00E5FF] cursor-pointer"
          />
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders size={16} className="text-amber-400" /> Attribution Instantanée des Courses
            </span>
            <p className="text-xs text-slate-400">Assigne automatiquement les commandes au livreur le plus proche et le mieux noté.</p>
          </div>
          <input 
            type="checkbox" 
            checked={autoAssignment} 
            onChange={() => setAutoAssignment(!autoAssignment)}
            className="w-5 h-5 accent-[#00E5FF] cursor-pointer"
          />
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert size={16} className="text-emerald-400" /> Mode Éco-Carburant & Micro-dons FHT
            </span>
            <p className="text-xs text-slate-400">Privilégie les trajets à faible émission et valide le micro-don solidaire.</p>
          </div>
          <input 
            type="checkbox" 
            checked={ecoMode} 
            onChange={() => setEcoMode(!ecoMode)}
            className="w-5 h-5 accent-[#00E5FF] cursor-pointer"
          />
        </div>

      </div>

      <div className="pt-4 border-t border-white/10 flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:opacity-90 transition-all cursor-pointer flex items-center gap-2"
        >
          <CheckCircle2 size={16} /> Enregistrer les configurations IA
        </button>
      </div>

    </div>
  );
}