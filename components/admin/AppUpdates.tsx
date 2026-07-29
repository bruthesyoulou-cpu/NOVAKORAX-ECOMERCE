'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { RefreshCw, Download, CheckCircle2 } from 'lucide-react';

type AppUpdatesProps = {
  isDarkMode: boolean;
};

export default function AppUpdates({ isDarkMode }: AppUpdatesProps) {
  const [updating, setUpdating] = useState(false);

  const handleUpdate = () => {
    setUpdating(true);
    toast.info("Téléchargement et application de la mise à jour v2.4.1...");
    setTimeout(() => {
      setUpdating(false);
      toast.success("Système mis à jour avec succès vers la version v2.4.1 !");
    }, 2000);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
    }`}>
      <div className="border-b border-white/10 pb-4">
        <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <RefreshCw size={20} className={updating ? 'animate-spin' : ''} /> Mises à jour de l'application
        </h3>
        <p className="text-xs text-slate-400 mt-1">Gérez les versions du noyau et les déploiements du système Novakorax.</p>
      </div>

      <div className="p-6 rounded-2xl border border-white/10 bg-black/30 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-sm font-bold">Version Actuelle du Noyau</h4>
            <p className="text-xs text-emerald-400 font-mono mt-0.5">v2.4.0 (Stable & Sécurisé)</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
            À jour
          </span>
        </div>

        <div className="pt-4 border-t border-white/10 flex justify-between items-center">
          <div>
            <h4 className="text-sm font-bold">Mise à jour disponible : v2.4.1</h4>
            <p className="text-xs text-slate-400 mt-0.5">Correctifs de sécurité et optimisation des flux API partenaires.</p>
          </div>
          <button
            onClick={handleUpdate}
            disabled={updating}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download size={14} /> {updating ? 'Installation...' : 'Installer la mise à jour'}
          </button>
        </div>
      </div>
    </div>
  );
}