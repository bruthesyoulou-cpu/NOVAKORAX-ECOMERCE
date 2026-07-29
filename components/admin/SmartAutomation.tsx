'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Cpu, Zap, Clock, ShieldCheck, CheckCircle2, RefreshCw } from "lucide-react";

type SmartAutomationProps = {
  isDarkMode: boolean;
};

export default function SmartAutomation({ isDarkMode }: SmartAutomationProps) {
  const [autoVerifyVendors, setAutoVerifyVendors] = useState<boolean>(true);
  const [scheduledUpdates, setScheduledUpdates] = useState<boolean>(true);
  const [autoFraudDetection, setAutoFraudDetection] = useState<boolean>(true);
  const [fhtCampaignSync, setFhtCampaignSync] = useState<boolean>(false);

  const [updateFrequency, setUpdateFrequency] = useState<'quotidien' | 'hebdomadaire' | 'mensuel'>('hebdomadaire');

  const handleToggle = (featureName: string, currentState: boolean, setter: (val: boolean) => void) => {
    setter(!currentState);
    toast.success(`Automatisation "${featureName}" ${!currentState ? 'activée' : 'désactivée'} avec succès !`);
  };

  const handleTriggerManualDeployment = () => {
    toast.info("Déploiement immédiat de la mise à jour Novakorax en cours...");
    setTimeout(() => {
      toast.success("Mise à jour déployée sur tous les serveurs avec succès !");
    }, 1500);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white shadow-black/60' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900 shadow-slate-300'
    }`}>
      
      {/* En-tête du module */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-orange-900/50 pb-6">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
            <Cpu size={20} className="text-[#00E5FF]" /> AUTOMATISATION INTELLIGENTE
          </h2>
          <p className="text-xs text-slate-400 mt-1">Configurez les processus autonomes, validations et déploiements programmés.</p>
        </div>

        <button
          onClick={handleTriggerManualDeployment}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2"
        >
          <RefreshCw size={14} /> Déployer MàJ Immédiate
        </button>
      </div>

      {/* Grille des règles d'automatisation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Règle 1 : Validation automatique des vendeurs */}
        <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#00E5FF]/40 transition-all">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Validation Vendeurs Premium</h4>
                <p className="text-[11px] text-slate-400">Approbation instantanée basée sur les critères de conformité KATH.</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("Validation Vendeurs Premium", autoVerifyVendors, setAutoVerifyVendors)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer p-1 ${autoVerifyVendors ? 'bg-[#00E5FF]' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${autoVerifyVendors ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          <div className="pt-2 border-t border-white/5 text-[10px] text-emerald-400 font-mono flex items-center gap-1">
            <CheckCircle2 size={12} /> Statut : Actif en arrière-plan
          </div>
        </div>

        {/* Règle 2 : Déploiement programmé des mises à jour */}
        <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#FF7A00]/40 transition-all">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] flex items-center justify-center">
                <Clock size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Déploiement Programmé</h4>
                <p className="text-[11px] text-slate-400">Mises à jour des codes sources et patches de sécurité nocturnes.</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("Déploiement Programmé", scheduledUpdates, setScheduledUpdates)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer p-1 ${scheduledUpdates ? 'bg-[#FF7A00]' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${scheduledUpdates ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
            <span className="text-slate-400 text-[10px]">Fréquence :</span>
            <select
              value={updateFrequency}
              onChange={(e) => {
                setUpdateFrequency(e.target.value as any);
                toast.success(`Fréquence modifiée : ${e.target.value}`);
              }}
              className="px-2 py-1 rounded-lg border border-white/10 bg-black/40 text-[11px] text-white outline-none cursor-pointer"
            >
              <option value="quotidien">Quotidien (03:00)</option>
              <option value="hebdomadaire">Hebdomadaire (Dimanche)</option>
              <option value="mensuel">Mensuel</option>
            </select>
          </div>
        </div>

        {/* Règle 3 : Détection de fraude IA */}
        <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#00E5FF]/40 transition-all">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center">
                <Zap size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Détection de Fraude IA</h4>
                <p className="text-[11px] text-slate-400">Blocage automatique des transactions et paris suspects.</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("Détection de Fraude IA", autoFraudDetection, setAutoFraudDetection)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer p-1 ${autoFraudDetection ? 'bg-[#00E5FF]' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${autoFraudDetection ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          <div className="pt-2 border-t border-white/5 text-[10px] text-emerald-400 font-mono flex items-center gap-1">
            <CheckCircle2 size={12} /> Algorithme KATH actif
          </div>
        </div>

        {/* Règle 4 : Synchronisation Campagne FHT Fondation */}
        <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 flex flex-col justify-between hover:border-[#FF7A00]/40 transition-all">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] flex items-center justify-center">
                <Cpu size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Synchro Campagne FHT</h4>
                <p className="text-[11px] text-slate-400">Mise à jour automatique des compteurs de dons (Juin-Juillet).</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle("Synchro Campagne FHT", fhtCampaignSync, setFhtCampaignSync)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer p-1 ${fhtCampaignSync ? 'bg-[#FF7A00]' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${fhtCampaignSync ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-mono">
            {fhtCampaignSync ? 'Actif (Sync Live)' : 'Inactif (Manuel)'}
          </div>
        </div>

      </div>

    </div>
  );
}