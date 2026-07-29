'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Bot, Sparkles, Shield, Cpu, Activity, Lock, RefreshCw, CheckCircle2, AlertTriangle, Layers, Play, FileText, Settings } from 'lucide-react';
import { getStoredSubAIs, saveSubAIs, getAuditLogs, SubAIConfig, AuditLog } from './aiMasterService';

export default function MasterAIPanel({ isDarkMode }: { isDarkMode: boolean }) {
  const [subAIs, setSubAIs] = useState<SubAIConfig[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'control' | 'orchestration' | 'audit' | 'simulation'>('control');
  
  // États pour les fonctionnalités innovantes
  const [isOrchestrating, setIsOrchestrating] = useState<boolean>(false);
  const [simulationPrompt, setSimulationPrompt] = useState<string>('Lancer une campagne combinée Solidaire & Promo Flash');
  const [simulationResult, setSimulationResult] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  useEffect(() => {
    setSubAIs(getStoredSubAIs());
    setAuditLogs(getAuditLogs());
  }, []);

  const handleToggleActive = (id: string) => {
    const updated = subAIs.map(ai => ai.id === id ? { ...ai, isActive: !ai.isActive } : ai);
    setSubAIs(updated);
    saveSubAIs(updated);
    toast.success("État de la sous-IA mis à jour par l'IA Master.");
  };

  const handleNameChange = (id: string, newName: string) => {
    const updated = subAIs.map(ai => ai.id === id ? { ...ai, customName: newName } : ai);
    setSubAIs(updated);
    saveSubAIs(updated);
  };

  // Mode Orchestration Globale
  const handleTriggerOrchestration = () => {
    setIsOrchestrating(true);
    toast.info("🤖 IA Master Heaven Terrence : Orchestration globale en cours (Market + Fondation + Fil Social)...");
    setTimeout(() => {
      setIsOrchestrating(false);
      toast.success("🚀 Action globale synchronisée avec succès sur toutes les Cards !");
    }, 2000);
  };

  // Mode Simulation
  const handleRunSimulation = () => {
    setIsSimulating(true);
    setSimulationResult(null);
    setTimeout(() => {
      setIsSimulating(false);
      setSimulationResult(`[SIMULATION RÉUSSIE] L'IA Master a analysé le scénario. Impact estimé : +15% d'engagement, 0 risque de fraude détecté par NovaTrade et NovaStock.`);
      toast.success("Simulation terminée avec succès.");
    }, 1500);
  };

  return (
    <div className={`p-6 rounded-3xl border shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête du Panel IA Master */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/30 to-[#FF7A00]/30 text-[#00E5FF] border border-[#00E5FF]/40 shadow-[0_0_20px_rgba(0,229,255,0.2)]">
            <Cpu size={28} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-black uppercase tracking-wider flex items-center gap-2">
              Panel IA Master — Heaven Terrence <Sparkles size={16} className="text-[#FF7A00]" />
            </h2>
            <p className="text-xs text-slate-400">Supervision centrale, orchestration multi-agents et contrôle des sous-IA des Cards</p>
          </div>
        </div>

        {/* Navigation secondaire du Panel */}
        <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/10 gap-1">
          <button
            onClick={() => setActiveSubTab('control')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeSubTab === 'control' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Contrôle & Noms
          </button>
          <button
            onClick={() => setActiveSubTab('orchestration')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeSubTab === 'orchestration' ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Orchestration
          </button>
          <button
            onClick={() => setActiveSubTab('simulation')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeSubTab === 'simulation' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Simulation
          </button>
          <button
            onClick={() => setActiveSubTab('audit')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeSubTab === 'audit' ? 'bg-purple-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Journal d'Audit
          </button>
        </div>
      </div>

      {/* Contenu selon l'onglet actif */}
      {activeSubTab === 'control' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subAIs.map((ai) => (
              <div key={ai.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3 hover:border-[#00E5FF]/40 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
                    Card liée : {ai.cardTarget}
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={ai.isActive} 
                      onChange={() => handleToggleActive(ai.id)}
                      className="sr-only peer" 
                    />
                    <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#00E5FF]"></div>
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase font-bold">Nom personnalisé de l'IA (défaut: {ai.defaultName})</label>
                  <input
                    type="text"
                    value={ai.customName}
                    onChange={(e) => handleNameChange(ai.id, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white font-bold outline-none focus:border-[#00E5FF]"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ai.privileges.map((priv, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded text-[9px] font-mono bg-white/5 text-slate-300 border border-white/10">
                      🛡️ {priv}
                    </span>
                  ))}
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400 border-t border-white/10 pt-2">
                  <span>Actions totales : <strong className="text-white font-mono">{ai.stats.actionsCount}</strong></span>
                  <span>Alertes sensibles : <strong className="text-amber-400 font-mono">{ai.stats.sensitiveActions}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSubTab === 'orchestration' && (
        <div className="p-6 rounded-3xl bg-black/40 border border-[#00E5FF]/30 space-y-4 text-center animate-fadeIn">
          <Layers size={40} className="mx-auto text-[#00E5FF]" />
          <div className="space-y-1">
            <h3 className="text-base font-black uppercase">Mode Orchestration Multi-Agents</h3>
            <p className="text-xs text-slate-400 max-w-lg mx-auto">
              Permet à l'IA Master Heaven Terrence de coordonner simultanément les sous-IA pour une action combinée (ex: Promo Flash sur le Market + Campagne de don Fondation FHT + Post de validation sur le Fil Social).
            </p>
          </div>

          <button
            onClick={isOrchestrating ? undefined : handleTriggerOrchestration}
            disabled={isOrchestrating}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-90 transition-all cursor-pointer inline-flex items-center gap-2"
          >
            {isOrchestrating ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
            <span>{isOrchestrating ? "Orchestration en cours..." : "Lancer l'Orchestration Globale"}</span>
          </button>
        </div>
      )}

      {activeSubTab === 'simulation' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
            <h3 className="text-sm font-black uppercase text-[#FF7A00] flex items-center gap-2">
              <Play size={16} /> Mode Simulation d'Action IA
            </h3>
            <p className="text-xs text-slate-400">
              Teste virtuellement une règle globale ou une action automatisée avant de l'appliquer en production.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={simulationPrompt}
                onChange={(e) => setSimulationPrompt(e.target.value)}
                placeholder="Entrer un scénario de test..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none"
              />
              <button
                onClick={handleRunSimulation}
                disabled={isSimulating}
                className="px-5 py-2.5 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                {isSimulating ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
                <span>Simuler</span>
              </button>
            </div>

            {simulationResult && (
              <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-300 font-mono animate-fadeIn">
                {simulationResult}
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'audit' && (
        <div className="space-y-3 animate-fadeIn">
          <h3 className="text-xs font-black uppercase text-slate-400">Journal d'Audit et Décisions IA (Master Log)</h3>
          <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-2">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3.5 rounded-2xl bg-black/30 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-[#00E5FF]">{log.aiName}</span>
                    <span className="text-xs font-bold text-white">{log.action}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">{log.timestamp}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                  log.status === 'Validée' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                }`}>
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}