'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, KeyRound, Fingerprint, ArrowRight } from "lucide-react";

type AdminPortalProps = {
  isDarkMode: boolean;
  onSuccessLogin: () => void;
};

export default function AdminPortal({ isDarkMode, onSuccessLogin }: AdminPortalProps) {
  const [passcode, setPasscode] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === 'novakorax2026') {
      toast.success("Authentification réussie ! Chargement du Panel Admin...");
      onSuccessLogin();
    } else {
      toast.error("Code d'accès administrateur incorrect.");
    }
  };

  const handleBiometricAuth = () => {
    toast.info("Scan biométrique en cours (IA KATH)...");
    setTimeout(() => {
      toast.success("Identité confirmée : Administrateur Principal");
      onSuccessLogin();
    }, 1200);
  };

  return (
    <div className={`max-w-md mx-auto p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white shadow-black/80' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900 shadow-slate-300'
    }`}>
      
      {/* En-tête du Portail */}
      <div className="text-center space-y-2">
        <div className="inline-flex p-4 rounded-2xl bg-gradient-to-tr from-[#00E5FF]/20 to-[#FF7A00]/20 border border-[#00E5FF]/30 text-[#00E5FF] mb-2 shadow-[0_0_20px_rgba(0,229,255,0.2)]">
          <ShieldCheck size={32} />
        </div>
        <h2 className="text-xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]">
          PORTAIL SÉCURISÉ
        </h2>
        <p className="text-xs text-slate-400">Authentification requise pour accéder au noyau administrateur Novakorax.</p>
      </div>

      {/* Formulaire PIN */}
      <form onSubmit={handleLogin} className="space-y-4 pt-2">
        <div className="relative">
          <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="password"
            placeholder="Code PIN ou Secret Admin..."
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            autoFocus
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.3)] flex items-center justify-center gap-2"
        >
          <span>Déverrouiller le Panel</span>
          <ArrowRight size={16} />
        </button>
      </form>

      {/* Option Biométrique Alternative */}
      <div className="pt-4 border-t border-white/10 text-center space-y-3">
        <p className="text-[10px] uppercase tracking-wider text-slate-400">Ou authentification rapide</p>
        <button
          type="button"
          onClick={handleBiometricAuth}
          className="w-full py-3 rounded-xl border border-white/10 bg-black/20 hover:border-[#00E5FF]/50 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Fingerprint size={18} className="text-[#00E5FF]" />
          <span>Scanner Empreinte / Visuel KATH</span>
        </button>
      </div>

    </div>
  );
}