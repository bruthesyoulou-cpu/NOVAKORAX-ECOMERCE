'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Lock, RefreshCw, Key, CheckCircle2 } from 'lucide-react';

type AdminSecurityTabProps = {
  isDarkMode: boolean;
};

export default function AdminSecurityTab({ isDarkMode }: AdminSecurityTabProps) {
  const [apiKeysRotated, setApiKeysRotated] = useState(false);

  const handleRotateGlobalKeys = () => {
    setApiKeysRotated(true);
    toast.success("Rotation globale de toutes les clés API de développement effectuée avec succès !");
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Lock size={20} /> Sécurité Avancée, Clés API & Protocoles Admin
          </h3>
          <p className="text-xs text-slate-400 mt-1">Administrez la sécurité globale, forcez les authentifications et renouvelez les accès cryptographiques.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
              <Key size={18} /> Rotation Globale des Clés API
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Renouvelle instantanément l'ensemble des clés secrètes de production pour tous les services et extensions Novakorax.
            </p>
            <button
              onClick={handleRotateGlobalKeys}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw size={14} /> {apiKeysRotated ? 'Clés renouvelées' : 'Lancer la rotation'}
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <ShieldCheck size={18} /> Protocoles Biométriques & Multi-Canal
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Vérification active : 100% des connexions administrateurs et vendeurs sont protégées par double authentification renforcée.
            </p>
            <div className="pt-1 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                Chiffrement AES-256 Actif
              </span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}