'use client';

import { toast } from 'sonner';
import { Sparkles, Download, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

type DeliverySmartAIProps = {
  isDarkMode: boolean;
};

export default function DeliverySmartAI({ isDarkMode }: DeliverySmartAIProps) {
  const handleExport = (format: 'PDF' | 'CSV') => {
    toast.success(`Exportation de votre carnet d'adresses au format ${format} réussie !`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Sparkles size={20} /> IA KATH & Analyses de Livraison
          </h3>
          <p className="text-xs text-slate-400 mt-1">Suggestions contextuelles et gestion intelligente de votre carnet logistique.</p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 flex items-start gap-4">
          <div className="p-3 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF]">
            <Sparkles size={22} />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF]">Suggestion Contextuelle KATH</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              "Tu commandes souvent au bureau (Plateau) en semaine. Veux-tu définir cette adresse comme par défaut du lundi au vendredi ?"
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 flex items-start gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400">
            <ShieldCheck size={22} />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400">Validation & Sécurité</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Toutes les adresses enregistrées ont été vérifiées et géolocalisées pour garantir zéro échec de livraison.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}