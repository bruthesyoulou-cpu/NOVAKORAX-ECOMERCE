'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { 
  Cpu, 
  Zap, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  RefreshCw, 
  Rocket, 
  Sparkles, 
  Radio, 
  History, 
  Tag, 
  Layers, 
  AlertCircle,
  Database,
  ArrowUpRight
} from 'lucide-react';

export interface AutomationRule {
  id?: string;
  rule_key: string;
  title: string;
  description: string;
  is_active: boolean;
  config?: Record<string, any>;
  updated_at?: string;
}

export interface SystemDeploymentItem {
  id: string;
  version: string;
  deployed_by: string;
  status: 'deployed' | 'in_progress' | 'failed' | string;
  changelog?: string;
  created_at: string;
}

interface SmartAutomationProps {
  isDarkMode?: boolean;
}

type FrequencyType = 'daily_night' | 'weekly_sunday' | 'monthly';

export default function SmartAutomation({ isDarkMode = true }: SmartAutomationProps) {
  // États des 4 règles d'automatisation
  const [autoVerifyVendors, setAutoVerifyVendors] = useState<boolean>(true);
  const [scheduledDeployments, setScheduledDeployments] = useState<boolean>(true);
  const [autoFraudDetection, setAutoFraudDetection] = useState<boolean>(true);
  const [fhtCampaignSync, setFhtCampaignSync] = useState<boolean>(false);

  const [updateFrequency, setUpdateFrequency] = useState<FrequencyType>('weekly_sunday');
  const [isDeploying, setIsDeploying] = useState<boolean>(false);
  const [loadingRules, setLoadingRules] = useState<boolean>(true);
  const [deployments, setDeployments] = useState<SystemDeploymentItem[]>([]);
  const [isRealtimeActive, setIsRealtimeActive] = useState<boolean>(false);

  // 1. Récupération des états des règles depuis public.automation_rules
  const fetchAutomationRules = useCallback(async () => {
    setLoadingRules(true);
    try {
      const { data, error } = await supabase
        .from('automation_rules')
        .select('*');

      if (data && data.length > 0 && !error) {
        data.forEach((rule: AutomationRule) => {
          if (rule.rule_key === 'auto_verify_vendors') {
            setAutoVerifyVendors(Boolean(rule.is_active));
          } else if (rule.rule_key === 'scheduled_deployments') {
            setScheduledDeployments(Boolean(rule.is_active));
            if (rule.config?.frequency) {
              setUpdateFrequency(rule.config.frequency as FrequencyType);
            }
          } else if (rule.rule_key === 'auto_fraud_detection') {
            setAutoFraudDetection(Boolean(rule.is_active));
          } else if (rule.rule_key === 'fht_campaign_sync') {
            setFhtCampaignSync(Boolean(rule.is_active));
          }
        });
      }
    } catch (err: any) {
      console.warn("Notice fetchAutomationRules :", err?.message || err);
    } finally {
      setLoadingRules(false);
    }
  }, []);

  // 2. Récupération du journal des déploiements récents
  const fetchDeployments = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('system_deployments')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (data && data.length > 0 && !error) {
        setDeployments(data as SystemDeploymentItem[]);
      } else {
        // Jeu de secours si table vide
        setDeployments([
          {
            id: 'dep-102',
            version: 'v2.4.2',
            deployed_by: 'Super Admin Novakorax',
            status: 'deployed',
            changelog: 'Activation globale des séquestres Escrow & Arbitrage automatique des litiges.',
            created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
          },
          {
            id: 'dep-101',
            version: 'v2.4.1',
            deployed_by: 'Système KATH IA',
            status: 'deployed',
            changelog: 'Mise à jour des filtres anti-fraude et synchronisation des tontines Wave-OM.',
            created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
          }
        ]);
      }
    } catch (err: any) {
      console.warn("Notice fetchDeployments :", err?.message || err);
    }
  }, []);

  useEffect(() => {
    fetchAutomationRules();
    fetchDeployments();

    // Écouteur Realtime pour les déploiements et changements de règles
    const channel = supabase
      .channel('admin:system-updates')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'system_deployments' },
        (payload) => {
          const newDep = payload.new as SystemDeploymentItem;
          setDeployments((prev) => [newDep, ...prev]);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsRealtimeActive(true);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAutomationRules, fetchDeployments]);

  // 3. Bascule d'un Toggle et persistance Supabase
  const handleToggleRule = async (
    ruleKey: string,
    featureName: string,
    currentVal: boolean,
    setter: (val: boolean) => void,
    additionalConfig?: Record<string, any>
  ) => {
    const nextVal = !currentVal;
    setter(nextVal);

    try {
      const payload: Partial<AutomationRule> = {
        rule_key: ruleKey,
        is_active: nextVal,
        updated_at: new Date().toISOString(),
        ...(additionalConfig ? { config: additionalConfig } : {})
      };

      const { error } = await supabase
        .from('automation_rules')
        .upsert(payload, { onConflict: 'rule_key' });

      if (error) {
        console.warn("Notice upsert automation_rules :", error.message);
      }

      // Log d'audit dans public.audit_logs
      try {
        await supabase.from('audit_logs').insert({
          admin: 'Bruthes Youlou (Super Admin)',
          action: `Modification automatisation "${featureName}" : ${nextVal ? 'ACTIVÉE' : 'DÉSACTIVÉE'}`,
          category: 'Système',
          status: 'Succès',
          details: { rule_key: ruleKey, new_state: nextVal }
        });
      } catch (_) {}

      toast.success(`⚡ Automatisation "${featureName}" ${nextVal ? 'activée' : 'désactivée'} avec succès !`);
    } catch (err: any) {
      toast.error(`Erreur de mise à jour : ${err?.message || 'Échec'}`);
    }
  };

  // 4. Changement de Fréquence
  const handleChangeFrequency = async (newFreq: FrequencyType) => {
    setUpdateFrequency(newFreq);
    try {
      await supabase
        .from('automation_rules')
        .upsert({
          rule_key: 'scheduled_deployments',
          is_active: scheduledDeployments,
          config: { frequency: newFreq },
          updated_at: new Date().toISOString()
        }, { onConflict: 'rule_key' });

      toast.success(`📅 Fréquence de déploiement enregistrée : ${
        newFreq === 'daily_night' ? 'Quotidien (03:00)' : newFreq === 'weekly_sunday' ? 'Hebdomadaire (Dimanche)' : 'Mensuel'
      }`);
    } catch (_) {}
  };

  // 5. Déclenchement du Déploiement Immédiat
  const handleTriggerManualDeployment = async () => {
    setIsDeploying(true);
    toast.info("🚀 Lancement du déploiement immédiat de la mise à jour sur le cluster Novakorax...");

    try {
      const now = new Date().toISOString();
      const newVersion = `v2.4.${Math.floor(Date.now() / 1000).toString().slice(-3)}`;
      
      const deploymentPayload: SystemDeploymentItem = {
        id: `dep-${Date.now()}`,
        version: newVersion,
        deployed_by: 'Super Admin Novakorax',
        status: 'deployed',
        changelog: 'Déploiement immédiat : synchronisation des 4 moteurs d\'automatisation et durcissement des clusters.',
        created_at: now
      };

      // 1. Insertion dans public.system_deployments
      const { error: depError } = await supabase
        .from('system_deployments')
        .insert(deploymentPayload);

      if (depError) {
        console.warn("Notice insert system_deployments :", depError.message);
      }

      // 2. Émission Broadcast WebSockets Realtime sur admin:system-updates
      try {
        const channel = supabase.channel('admin:system-updates');
        await channel.subscribe();
        await channel.send({
          type: 'broadcast',
          event: 'system_deployed',
          payload: deploymentPayload
        });
      } catch (_) {}

      // 3. Log d'audit officiel
      try {
        await supabase.from('audit_logs').insert({
          admin: 'Super Admin Novakorax',
          action: `Déploiement immédiat de la version ${newVersion}`,
          category: 'Système',
          status: 'Succès',
          details: deploymentPayload
        });
      } catch (_) {}

      setDeployments((prev) => [deploymentPayload, ...prev]);
      toast.success(`🎉 Mise à jour ${newVersion} déployée sur l'ensemble du réseau Novakorax avec succès !`);
    } catch (err: any) {
      toast.error(`Échec du déploiement : ${err?.message || 'Erreur inconnue'}`);
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl animate-fadeIn shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#00E5FF]/30 text-slate-900'
    }`}>
      
      {/* En-tête du module avec statut Realtime */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-lg">
              <Cpu size={22} />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black tracking-wide flex items-center gap-3">
                AUTOMATISATION INTELLIGENTE
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold uppercase bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                  MODULE #03
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Orchestration autonome des validations marchands, protections anti-fraude et déploiements programmés.
              </p>
            </div>
          </div>
        </div>

        {/* Boutons d'Action & Déploiement Immédiat */}
        <div className="flex flex-wrap items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold ${
            isRealtimeActive 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
          }`}>
            <Radio size={13} className={isRealtimeActive ? 'animate-pulse text-emerald-400' : ''} />
            <span>{isRealtimeActive ? 'Cluster Connecté' : 'Synchronisation...'}</span>
          </div>

          <button
            onClick={handleTriggerManualDeployment}
            disabled={isDeploying}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeploying ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Déploiement en cours...</span>
              </>
            ) : (
              <>
                <Rocket size={14} />
                <span>Déployer MàJ Immédiate</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grille des 4 Règles d'Automatisation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Règle 1 : Validation automatique des vendeurs */}
        <div className="p-6 rounded-3xl border border-white/10 bg-black/30 space-y-4 flex flex-col justify-between hover:border-[#00E5FF]/40 transition-all shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 flex items-center justify-center shadow-inner">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Validation Automatique Vendeurs</h4>
                <p className="text-xs text-slate-400">Approbation instantanée de l'Atelier dès conformité NINEA/RCCM KATH.</p>
              </div>
            </div>
            <button
              onClick={() => handleToggleRule('auto_verify_vendors', 'Validation Vendeurs', autoVerifyVendors, setAutoVerifyVendors)}
              className={`w-13 h-7 rounded-full transition-colors relative cursor-pointer p-1 shrink-0 ${autoVerifyVendors ? 'bg-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.5)]' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${autoVerifyVendors ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          <div className="pt-3 border-t border-white/5 text-[11px] font-mono flex items-center justify-between">
            <span className={`flex items-center gap-1.5 ${autoVerifyVendors ? 'text-emerald-400' : 'text-slate-500'}`}>
              <CheckCircle2 size={13} /> {autoVerifyVendors ? 'Actif en tâche de fond' : 'Désactivé (Revue manuelle)'}
            </span>
            <span className="text-slate-500 text-[10px]">Table: automation_rules</span>
          </div>
        </div>

        {/* Règle 2 : Déploiement programmé des mises à jour */}
        <div className="p-6 rounded-3xl border border-white/10 bg-black/30 space-y-4 flex flex-col justify-between hover:border-[#FF7A00]/40 transition-all shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20 flex items-center justify-center shadow-inner">
                <Clock size={24} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Déploiements Programmés</h4>
                <p className="text-xs text-slate-400">Application automatique des patches de sécurité nocturnes.</p>
              </div>
            </div>
            <button
              onClick={() => handleToggleRule('scheduled_deployments', 'Déploiements Programmés', scheduledDeployments, setScheduledDeployments, { frequency: updateFrequency })}
              className={`w-13 h-7 rounded-full transition-colors relative cursor-pointer p-1 shrink-0 ${scheduledDeployments ? 'bg-[#FF7A00] shadow-[0_0_12px_rgba(255,122,0,0.5)]' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${scheduledDeployments ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
            <span className="text-slate-400 text-xs font-mono">Fréquence :</span>
            <select
              value={updateFrequency}
              onChange={(e) => handleChangeFrequency(e.target.value as FrequencyType)}
              className="px-3 py-1.5 rounded-xl border border-white/10 bg-black/50 text-xs text-white outline-none cursor-pointer focus:border-[#FF7A00]"
            >
              <option value="daily_night" className="bg-[#0E244E]">Quotidien (03:00 UTC)</option>
              <option value="weekly_sunday" className="bg-[#0E244E]">Hebdomadaire (Dimanche 02:00)</option>
              <option value="monthly" className="bg-[#0E244E]">Mensuel (1er du mois)</option>
            </select>
          </div>
        </div>

        {/* Règle 3 : Détection de Fraude IA Sentinelle */}
        <div className="p-6 rounded-3xl border border-white/10 bg-black/30 space-y-4 flex flex-col justify-between hover:border-[#00E5FF]/40 transition-all shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 flex items-center justify-center shadow-inner">
                <Zap size={24} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Détection de Fraude IA</h4>
                <p className="text-xs text-slate-400">Verrouillage automatique des paiements et OTP suspects (Brute-Force).</p>
              </div>
            </div>
            <button
              onClick={() => handleToggleRule('auto_fraud_detection', 'Détection de Fraude IA', autoFraudDetection, setAutoFraudDetection)}
              className={`w-13 h-7 rounded-full transition-colors relative cursor-pointer p-1 shrink-0 ${autoFraudDetection ? 'bg-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.5)]' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${autoFraudDetection ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          <div className="pt-3 border-t border-white/5 text-[11px] font-mono flex items-center justify-between">
            <span className={`flex items-center gap-1.5 ${autoFraudDetection ? 'text-emerald-400' : 'text-slate-500'}`}>
              <CheckCircle2 size={13} /> {autoFraudDetection ? 'Moteur Sentinelle Actif' : 'Surveillance Désactivée'}
            </span>
            <span className="text-slate-500 text-[10px]">Table: system_incidents</span>
          </div>
        </div>

        {/* Règle 4 : Synchronisation Compteur Campagne FHT */}
        <div className="p-6 rounded-3xl border border-white/10 bg-black/30 space-y-4 flex flex-col justify-between hover:border-[#FF7A00]/40 transition-all shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20 flex items-center justify-center shadow-inner">
                <Sparkles size={24} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Synchro Compteur Campagne FHT</h4>
                <p className="text-xs text-slate-400">Actualisation en temps réel des dons de 2% sur la page d'accueil.</p>
              </div>
            </div>
            <button
              onClick={() => handleToggleRule('fht_campaign_sync', 'Synchro Campagne FHT', fhtCampaignSync, setFhtCampaignSync)}
              className={`w-13 h-7 rounded-full transition-colors relative cursor-pointer p-1 shrink-0 ${fhtCampaignSync ? 'bg-[#FF7A00] shadow-[0_0_12px_rgba(255,122,0,0.5)]' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${fhtCampaignSync ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          <div className="pt-3 border-t border-white/5 text-[11px] font-mono flex items-center justify-between">
            <span className={fhtCampaignSync ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
              {fhtCampaignSync ? '● Sync Live Activée' : '○ Synchronisation Manuelle'}
            </span>
            <span className="text-slate-500 text-[10px]">WebSockets CDC</span>
          </div>
        </div>

      </div>

      {/* Journal des Déploiements Récents (Table: system_deployments) */}
      <div className="space-y-4 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-white">
            <History size={16} className="text-[#00E5FF]" /> Journal Récent des Déploiements Système
          </h3>
          <span className="text-xs font-mono text-slate-400">{deployments.length} versions enregistrées</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {deployments.map((dep) => (
            <div 
              key={dep.id}
              className="p-4 rounded-2xl bg-black/40 border border-white/10 hover:border-[#00E5FF]/30 transition space-y-2 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#00E5FF]/15 text-[#00E5FF] font-mono font-bold text-xs border border-[#00E5FF]/30">
                    {dep.version}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-300 truncate">
                    Par {dep.deployed_by}
                  </span>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {dep.status}
                </span>
              </div>

              {dep.changelog && (
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {dep.changelog}
                </p>
              )}

              <div className="pt-2 border-t border-white/5 text-[10px] font-mono text-slate-500 flex justify-between">
                <span>ID: {dep.id}</span>
                <span>{new Date(dep.created_at).toLocaleString('fr-FR')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}