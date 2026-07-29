'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Settings, Sparkles, Store, HeartHandshake, UserCheck, CheckCircle2, Sliders, Lock } from "lucide-react";

type GlobalSettingsProps = {
  isDarkMode: boolean;
};

export default function GlobalSettings({ isDarkMode }: GlobalSettingsProps) {
  const [enableMarket, setEnableMarket] = useState<boolean>(true);
  const [enableFhtFoundation, setEnableFhtFoundation] = useState<boolean>(true);
  const [enableVendorHub, setEnableVendorHub] = useState<boolean>(true);
  const [animatedTextileBg, setAnimatedTextileBg] = useState<boolean>(true);
  
  // État pour modifier le mot de passe admin depuis le panel
  const [adminPassword, setAdminPassword] = useState<string>('novakorax2026');

  const handleToggle = (name: string, state: boolean, setter: (val: boolean) => void) => {
    setter(!state);
    toast.success(`Module "${name}" ${!state ? 'activé' : 'désactivé'} globalement !`);
  };

  const handleSaveSettings = () => {
    toast.success("Paramètres globaux et nouveau mot de passe admin enregistrés avec succès !");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white shadow-black/60' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900 shadow-slate-300'
    }`}>
      
      {/* En-tête du module */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-orange-900/50 pb-6">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
            <Settings size={20} className="text-[#00E5FF]" /> PARAMÈTRES GLOBAUX DE L'APPLICATION
          </h2>
          <p className="text-xs text-slate-400 mt-1">Contrôlez l'affichage, les thèmes, la sécurité et l'accès aux modules.</p>
        </div>

        <button
          onClick={handleSaveSettings}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2"
        >
          <CheckCircle2 size={14} /> Enregistrer
        </button>
      </div>

      {/* Sécurité : Modification du Mot de Passe Admin */}
      <div className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-black/30 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <Lock size={16} /> Sécurité : Mot de Passe de la Double-Séquence Admin
        </h3>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            placeholder="Nouveau mot de passe admin..."
            className="w-full px-3 py-2 rounded-xl border border-white/10 bg-black/40 text-xs text-white font-mono focus:border-[#00E5FF] outline-none"
          />
          <button
            onClick={() => toast.success("Mot de passe mis à jour pour la prochaine connexion !")}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40 text-xs font-bold hover:bg-[#00E5FF]/30 transition-all cursor-pointer whitespace-nowrap"
          >
            Mettre à jour
          </button>
        </div>
        <p className="text-[10px] text-slate-400 italic">
          Ce mot de passe est requis lors du double-clic sur le logo Novakorax pour déverrouiller le panel administrateur.
        </p>
      </div>

      {/* Activation / Désactivation des modules clés */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Sliders size={14} className="text-[#00E5FF]" /> Activation des Modules Novakorax
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#00E5FF]/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center">
                  <Store size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Market & Streetwear</h4>
                  <p className="text-[11px] text-slate-400">Boutique en ligne.</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle("Market & Streetwear", enableMarket, setEnableMarket)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer p-0.5 ${enableMarket ? 'bg-[#00E5FF]' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${enableMarket ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-mono">
              {enableMarket ? 'Actif sur la plateforme' : 'Désactivé'}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#FF7A00]/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] flex items-center justify-center">
                  <HeartHandshake size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">FHT Fondation</h4>
                  <p className="text-[11px] text-slate-400">Campagnes de dons.</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle("FHT Fondation", enableFhtFoundation, setEnableFhtFoundation)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer p-0.5 ${enableFhtFoundation ? 'bg-[#FF7A00]' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${enableFhtFoundation ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-mono">
              {enableFhtFoundation ? 'Actif' : 'Désactivé'}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#00E5FF]/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Hub Vendeur Pro</h4>
                  <p className="text-[11px] text-slate-400">Espace marchands.</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle("Hub Vendeur Pro", enableVendorHub, setEnableVendorHub)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer p-0.5 ${enableVendorHub ? 'bg-[#00E5FF]' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${enableVendorHub ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-mono">
              {enableVendorHub ? 'Actif' : 'Désactivé'}
            </div>
          </div>

        </div>
      </div>

      {/* Personnalisation Visuelle & Design */}
      <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
          <Sparkles size={16} /> Personnalisation du Design & Textile Animé
        </h3>

        <div className="flex items-center justify-between p-3.5 rounded-xl border border-white/5 bg-black/20">
          <div>
            <p className="text-xs font-bold text-white">Fond Textile Animé (Orange ↔ Bleu Nuit)</p>
            <p className="text-[10px] text-slate-400">Active les vagues lumineuses continues en arrière-plan.</p>
          </div>
          <button
            onClick={() => handleToggle("Fond Textile Animé", animatedTextileBg, setAnimatedTextileBg)}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer p-1 ${animatedTextileBg ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]' : 'bg-slate-700'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${animatedTextileBg ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

    </div>
  );
}