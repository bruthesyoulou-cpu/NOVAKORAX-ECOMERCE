'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Lock, Unlock } from 'lucide-react';

type SystemSettingsProps = {
  isDarkMode: boolean;
};

export default function SystemSettings({ isDarkMode }: SystemSettingsProps) {
  const [globalBypass, setGlobalBypass] = useState<boolean>(false);

  useEffect(() => {
    const savedBypass = localStorage.getItem('novakorax_admin_logged') === 'true';
    setGlobalBypass(savedBypass);
  }, []);

  const handleToggleGlobalBypass = (enabled: boolean) => {
    setGlobalBypass(enabled);
    localStorage.setItem('novakorax_admin_logged', enabled ? 'true' : 'false');
    window.dispatchEvent(new Event('storage'));
    
    if (enabled) {
      toast.success("🔓 Mode Bypass Admin Global activé : Accès total sur toutes les boutiques !");
    } else {
      toast.info("🔒 Mode Bypass Admin désactivé : Restrictions standards appliquées aux vendeurs.");
    }
  };

  return (
    <div className={`p-6 rounded-3xl border space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-900'
    }`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Supervision & Bypass Admin Global</h4>
            <p className="text-xs text-slate-400">Contrôle les privilèges et l'accès universel aux boutiques marchandes.</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase border ${
          globalBypass ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
        }`}>
          {globalBypass ? 'Bypass Actif 🔓' : 'Bypass Inactif 🔒'}
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
        <div className="space-y-1">
          <h5 className="text-xs font-bold uppercase text-white">Activer le Bypass Global pour le Hub Vendeur</h5>
          <p className="text-[11px] text-slate-400">Permet à l'administrateur de tester et superviser toutes les formules (Basic, Pro, Premium) instantanément.</p>
        </div>
        <button
          onClick={() => handleToggleGlobalBypass(!globalBypass)}
          className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md ${
            globalBypass ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
        >
          {globalBypass ? 'Désactiver' : 'Activer le Bypass'}
        </button>
      </div>
    </div>
  );
}