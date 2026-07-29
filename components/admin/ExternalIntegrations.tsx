'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Network, Key, CheckCircle2, Globe, RefreshCw, Copy } from "lucide-react";

type ExternalIntegrationsProps = {
  isDarkMode: boolean;
};

export default function ExternalIntegrations({ isDarkMode }: ExternalIntegrationsProps) {
  const [paymentGateway, setPaymentGateway] = useState<boolean>(true);
  const [logisticsApi, setLogisticsApi] = useState<boolean>(true);
  const [marketingSmtp, setMarketingSmtp] = useState<boolean>(false);
  const [apiKey, setApiKey] = useState<string>('nx_live_9982348109238409_sec');

  const handleToggle = (name: string, state: boolean, setter: (val: boolean) => void) => {
    setter(!state);
    toast.success(`Intégration "${name}" ${!state ? 'connectée' : 'déconnectée'}`);
  };

  const handleRegenerateKey = () => {
    const randomStr = Math.random().toString(36).substring(2);
    const newKey = 'nx_live_' + randomStr + '_sec';
    setApiKey(newKey);
    toast.success("Nouvelle clé API partenaire générée et sécurisée !");
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast.success("Clé API copiée dans le presse-papier !");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white shadow-black/60' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900 shadow-slate-300'
    }`}>
      
      {/* En-tête du module */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-orange-900/50 pb-6">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
            <Network size={20} className="text-[#00E5FF]" /> INTÉGRATIONS EXTERNES & API PARTENAIRES
          </h2>
          <p className="text-xs text-slate-400 mt-1">Connectez les services de paiement, la logistique et gérez vos clés d'accès API.</p>
        </div>

        <button
          onClick={() => toast.success("Paramètres d'intégration synchronisés avec succès !")}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2"
        >
          <CheckCircle2 size={14} /> Enregistrer
        </button>
      </div>

      {/* Services tiers connectés */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Passerelles & Services Tiers</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Passerelle de Paiement */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#00E5FF]/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center font-bold">
                  💳
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Paiement Sécurisé</h4>
                  <p className="text-[11px] text-slate-400">Stripe / Orange Money / MTN</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle("Passerelle de Paiement", paymentGateway, setPaymentGateway)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer p-0.5 ${paymentGateway ? 'bg-[#00E5FF]' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${paymentGateway ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-emerald-400 font-mono">
              {paymentGateway ? 'Statut : Connecté & Actif' : 'Statut : Déconnecté'}
            </div>
          </div>

          {/* Logistique & Livraison */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#FF7A00]/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] flex items-center justify-center font-bold">
                  🚚
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Logistique & Suivi</h4>
                  <p className="text-[11px] text-slate-400">DHL / Partenaires locaux</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle("Logistique & Suivi", logisticsApi, setLogisticsApi)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer p-0.5 ${logisticsApi ? 'bg-[#FF7A00]' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${logisticsApi ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-emerald-400 font-mono">
              {logisticsApi ? 'Statut : Connecté & Actif' : 'Statut : Déconnecté'}
            </div>
          </div>

          {/* Marketing & SMTP */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#00E5FF]/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center font-bold">
                  📧
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Campagnes & SMTP</h4>
                  <p className="text-[11px] text-slate-400">Brevo / Mailgun API</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle("Campagnes & SMTP", marketingSmtp, setMarketingSmtp)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer p-0.5 ${marketingSmtp ? 'bg-[#00E5FF]' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${marketingSmtp ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-emerald-400 font-mono">
              {marketingSmtp ? 'Statut : Connecté & Actif' : 'Statut : Inactif'}
            </div>
          </div>

        </div>
      </div>

      {/* Gestion des Clés API Ouvertes */}
      <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Key size={16} /> Clé API Publique / Partenaire Novakorax
          </h3>
          <button
            onClick={handleRegenerateKey}
            className="text-[11px] px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-[#00E5FF] hover:text-[#00E5FF] transition-all cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw size={12} /> Régénérer la clé
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={apiKey}
            className="w-full px-3 py-2 rounded-xl border border-white/10 bg-black/40 text-xs text-slate-300 font-mono select-all"
          />
          <button
            onClick={handleCopyKey}
            className="px-4 py-2 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40 text-xs font-bold hover:bg-[#00E5FF]/30 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Copy size={14} /> Copier
          </button>
        </div>
        <p className="text-[10px] text-slate-400 italic">
          Cette clé permet aux applications partenaires de se connecter aux endpoints officiels de la marketplace Novakorax. Ne la partagez jamais publiquement.
        </p>
      </div>

    </div>
  );
}