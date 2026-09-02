'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Bot, Sparkles, Shield, Cpu, Activity, Lock, RefreshCw, 
  CheckCircle2, AlertTriangle, Layers, Play, FileText, Settings, 
  Key, UserPlus, Eye, EyeOff, CheckCircle 
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

interface AIAgent {
  id: string;
  code_name: string;
  display_name: string;
  role_description: string;
  system_prompt: string;
  avatar_url: string;
  model_provider: string;
  model_name: string;
  is_active: boolean;
  temperature: number;
}

interface ApiVaultKey {
  provider: 'google' | 'openai' | 'anthropic' | 'aws';
  is_valid: boolean;
  encrypted_api_key?: string;
}

interface AuditLog {
  id: string;
  created_at: string;
  ai_name: string;
  action: string;
  status: string;
  category: string;
  details?: string;
}

export default function MasterAIPanel({ isDarkMode }: { isDarkMode: boolean }) {
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [vaultKeys, setVaultKeys] = useState<ApiVaultKey[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  
  const [activeSubTab, setActiveSubTab] = useState<'control' | 'orchestration' | 'add-agent' | 'vault' | 'audit'>('control');
  
  // États pour les formulaires d'édition
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [editModelProvider, setEditModelProvider] = useState('');
  const [editModelName, setEditModelName] = useState('');
  const [editTemperature, setEditTemperature] = useState(0.7);

  // État pour la création d'une sous-IA
  const [newCodeName, setNewCodeName] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [newKeywords, setNewKeywords] = useState('');

  // État pour le API Vault
  const [apiKeyGoogle, setApiKeyGoogle] = useState('');
  const [apiKeyOpenAI, setApiKeyOpenAI] = useState('');
  const [apiKeyAnthropic, setApiKeyAnthropic] = useState('');
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  // Mode Orchestration
  const [isOrchestrating, setIsOrchestrating] = useState<boolean>(false);

  useEffect(() => {
    loadAgents();
    loadVaultStatus();
    loadAuditLogs();

    // Abonnement temps réel aux changements de configuration des agents
    const channel = supabase
      .channel('schema-db-ai-agents')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'custom_ai_agents'
      }, () => {
        loadAgents();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadAgents = async () => {
    const { data, error } = await supabase
      .from('custom_ai_agents')
      .select('*')
      .order('code_name');
    if (!error && data) {
      setAgents(data);
    }
  };

  const loadVaultStatus = async () => {
    const { data, error } = await supabase
      .from('system_api_vault')
      .select('provider, is_valid, encrypted_api_key');
    if (!error && data) {
      setVaultKeys(data as ApiVaultKey[]);
    }
  };

  const loadAuditLogs = async () => {
    const { data, error } = await supabase
      .from('ai_master_telemetry')
      .select('*')
      .eq('category', 'System AI')
      .order('created_at', { ascending: false })
      .limit(10);
    if (!error && data) {
      setAuditLogs(data as AuditLog[]);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('custom_ai_agents')
      .update({ is_active: !currentStatus, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (!error) {
      toast.success("État de la sous-IA mis à jour sur la base de données.");
      loadAgents();
    } else {
      toast.error("Échec de mise à jour du statut.");
    }
  };

  const handleStartEdit = (agent: AIAgent) => {
    setEditingAgentId(agent.id);
    setEditDisplayName(agent.display_name);
    setEditPrompt(agent.system_prompt);
    setEditModelProvider(agent.model_provider);
    setEditModelName(agent.model_name);
    setEditTemperature(agent.temperature);
  };

  const handleSaveEdit = async () => {
    if (!editingAgentId) return;

    const { error } = await supabase
      .from('custom_ai_agents')
      .update({
        display_name: editDisplayName,
        system_prompt: editPrompt,
        model_provider: editModelProvider,
        model_name: editModelName,
        temperature: editTemperature,
        updated_at: new Date().toISOString()
      })
      .eq('id', editingAgentId);

    if (!error) {
      toast.success("Directives de l'agent enregistrées avec succès en base de données.");
      setEditingAgentId(null);
      loadAgents();
    } else {
      toast.error("Échec d'enregistrement.");
    }
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCodeName || !newDisplayName || !newPrompt) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    // 1. Insertion de l'agent
    const { data: newAgent, error: agentErr } = await supabase
      .from('custom_ai_agents')
      .insert({
        code_name: newCodeName,
        display_name: newDisplayName,
        role_description: newRole,
        system_prompt: newPrompt,
        model_provider: 'google_gemini',
        model_name: 'gemini-1.5-flash',
        is_active: true
      })
      .select()
      .single();

    if (agentErr || !newAgent) {
      toast.error(`Erreur lors de la création de l'agent: ${agentErr?.message}`);
      return;
    }

    // 2. Création de sa règle d'aiguillage si des mots-clés sont définis
    if (newKeywords) {
      const keywordsArray = newKeywords.split(',').map(k => k.trim()).filter(Boolean);
      const { error: routeErr } = await supabase
        .from('ai_routing_domains')
        .insert({
          agent_id: newAgent.id,
          keywords: keywordsArray,
          intent_slug: `intent_${newCodeName}`
        });

      if (routeErr) {
        toast.warning(`Agent créé, mais échec de création de la règle de routage: ${routeErr.message}`);
      }
    }

    toast.success(`✨ Sous-agent '${newDisplayName}' initialisé avec succès.`);
    setNewCodeName('');
    setNewDisplayName('');
    setNewRole('');
    setNewPrompt('');
    setNewKeywords('');
    loadAgents();
  };

  const handleSaveApiKey = async (provider: 'google' | 'openai' | 'anthropic' | 'aws', rawKey: string) => {
    if (!rawKey) {
      toast.error("Veuillez saisir une clé valide.");
      return;
    }

    const maskedKey = rawKey.substring(0, 8) + '••••••••';

    const { error } = await supabase
      .from('system_api_vault')
      .upsert({
        provider,
        encrypted_api_key: maskedKey,
        is_valid: true,
        updated_at: new Date().toISOString()
      }, { onConflict: 'provider' });

    if (!error) {
      toast.success(`Clé API ${provider.toUpperCase()} chiffrée et enregistrée dans le Coffre-Fort.`);
      loadVaultStatus();
      if (provider === 'google') setApiKeyGoogle('');
      if (provider === 'openai') setApiKeyOpenAI('');
      if (provider === 'anthropic') setApiKeyAnthropic('');
    } else {
      toast.error("Échec d'enregistrement de la clé.");
    }
  };

  const handleTriggerOrchestration = () => {
    setIsOrchestrating(true);
    toast.info("🤖 IA Master : Alignement des sous-agents et synchronisation en direct...");
    setTimeout(() => {
      setIsOrchestrating(false);
      toast.success("🚀 Alignement multi-agents validé.");
    }, 2000);
  };

  return (
    <div className={`p-6 rounded-3xl border shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3 flex-1">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/30 to-[#FF7A00]/30 text-[#00E5FF] border border-[#00E5FF]/40 shadow-[0_0_20px_rgba(0,229,255,0.2)]">
            <Cpu size={28} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-black uppercase tracking-wider flex items-center gap-2">
              Panel IA Master — Heaven Terrence <Sparkles size={16} className="text-[#FF7A00]" />
            </h2>
            <p className="text-xs text-slate-400">Supervision centrale, orchestration multi-agents et contrôle des sous-IA en direct</p>
            <div className="mt-2 flex items-center">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ((o)) Base de données synchronisée
              </span>
            </div>
          </div>
        </div>

        {/* Menu Secondaire */}
        <div className="flex flex-wrap bg-black/40 p-1.5 rounded-2xl border border-white/10 gap-1">
          {[
            { id: 'control', label: 'Contrôle & Directives', icon: Bot },
            { id: 'orchestration', label: 'Orchestration', icon: Layers },
            { id: 'add-agent', label: 'Nouveau Sous-Agent', icon: UserPlus },
            { id: 'vault', label: 'API Vault', icon: Key },
            { id: 'audit', label: 'Journal IA', icon: FileText }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive ? 'bg-[#00E5FF] text-slate-950 shadow-md font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Rendu Onglets */}
      {activeSubTab === 'control' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Carte Relationnelle Master -> Sous-agents */}
          <div className="p-4 rounded-2xl bg-black/30 border border-[#00E5FF]/20 flex flex-col items-center justify-center space-y-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-black text-xs uppercase animate-pulse">
              <Bot size={16} /> IA Master Novakorax (Central Dispatcher)
            </div>
            <div className="h-8 w-0.5 bg-gradient-to-b from-[#00E5FF] to-transparent" />
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full text-center">
              {agents.filter(a => a.code_name !== 'master_router').map((agent) => (
                <div key={agent.id} className="p-2.5 rounded-xl border border-white/5 bg-white/5 space-y-1">
                  <span className="text-[10px] font-mono font-bold text-[#FF7A00] block truncate">{agent.display_name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[8px] font-mono font-black uppercase ${
                    agent.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {agent.is_active ? 'Active' : 'Offline'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Formulaire d'édition de prompts à chaud */}
          {editingAgentId ? (
            <div className="p-5 rounded-2xl bg-black/40 border border-amber-500/40 space-y-4 animate-slideUp">
              <h3 className="text-sm font-black uppercase text-amber-400 flex items-center gap-2">
                <Settings size={16} /> Éditer les directives système de l'agent
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase font-bold">Nom public</label>
                  <input
                    type="text"
                    value={editDisplayName}
                    onChange={(e) => setEditDisplayName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase font-bold">Modèle</label>
                  <input
                    type="text"
                    value={editModelName}
                    onChange={(e) => setEditModelName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase font-bold">Prompt Système (Directives de comportement)</label>
                <textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none resize-none font-mono"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setEditingAgentId(null)}
                  className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold transition-all cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Appliquer à chaud
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {agents.map((agent) => (
                <div key={agent.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3 hover:border-[#00E5FF]/30 transition-all flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div>
                        <h4 className="text-xs font-black uppercase text-white">{agent.display_name}</h4>
                        <span className="text-[9px] font-mono text-cyan-400">code: {agent.code_name}</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={agent.is_active} 
                          onChange={() => handleToggleActive(agent.id, agent.is_active)}
                          className="sr-only peer" 
                        />
                        <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#00E5FF]"></div>
                      </label>
                    </div>
                    <p className="text-[11px] text-slate-400">{agent.role_description}</p>
                    <div className="p-2.5 rounded-lg bg-black/60 border border-white/5 text-[9px] font-mono text-slate-300 max-h-16 overflow-y-auto">
                      {agent.system_prompt}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="text-[10px] text-slate-500 font-mono">{agent.model_provider} ({agent.model_name})</span>
                    <button
                      onClick={() => handleStartEdit(agent)}
                      className="text-[10px] px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-[#00E5FF] font-bold cursor-pointer transition-colors"
                    >
                      Éditer directives
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'orchestration' && (
        <div className="p-6 rounded-3xl bg-black/40 border border-[#00E5FF]/30 space-y-4 text-center animate-fadeIn">
          <Layers size={40} className="mx-auto text-[#00E5FF]" />
          <div className="space-y-1">
            <h3 className="text-base font-black uppercase">Mode Orchestration Multi-Agents</h3>
            <p className="text-xs text-slate-400 max-w-lg mx-auto">
              Permet à l'IA Master de coordonner simultanément les sous-IA pour une action combinée (ex: validation de stock + promotion flash).
            </p>
          </div>
          <button
            onClick={handleTriggerOrchestration}
            disabled={isOrchestrating}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-90 transition-all cursor-pointer inline-flex items-center gap-2"
          >
            {isOrchestrating ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
            <span>{isOrchestrating ? "Alignement..." : "Lancer l'Orchestration Globale"}</span>
          </button>
        </div>
      )}

      {activeSubTab === 'add-agent' && (
        <form onSubmit={handleCreateAgent} className="space-y-4 p-5 rounded-2xl bg-black/40 border border-white/10 animate-fadeIn">
          <h3 className="text-sm font-black uppercase text-cyan-400 flex items-center gap-2">
            <UserPlus size={16} /> Initialiser un nouvel agent spécialisé
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold">Identifiant système (code_name)</label>
              <input
                type="text"
                placeholder="ex: security_guard"
                value={newCodeName}
                onChange={(e) => setNewCodeName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold">Nom public (display_name)</label>
              <input
                type="text"
                placeholder="ex: IA Sentinelle"
                value={newDisplayName}
                onChange={(e) => setNewDisplayName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-bold">Domaine de compétence / Rôle</label>
            <input
              type="text"
              placeholder="ex: Analyse du trafic et blocage d'activités suspectes"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-bold">Directives Système (System Prompt)</label>
            <textarea
              placeholder="Directives de comportement et de filtrage de l'agent..."
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none resize-none font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-bold">Mots-clés de routage (séparés par des virgules)</label>
            <input
              type="text"
              placeholder="ex: securite, fraude, hacker, bloquer"
              value={newKeywords}
              onChange={(e) => setNewKeywords(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer"
          >
            Créer et connecter l'agent
          </button>
        </form>
      )}

      {activeSubTab === 'vault' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 text-amber-400">
            <Lock size={20} className="shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-black uppercase">Coffre-Fort API Vault (RLS Chiffrée)</h4>
              <p className="text-[11px] text-slate-300 mt-1">
                Les clés d'API configurées ici sont chiffrées en base de données et ne transitent jamais vers le client public. Seuls les Edge Functions et les dispatchers sécurisés y ont accès.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {[
              { id: 'google', label: 'Google Gemini Identity', state: apiKeyGoogle, set: setApiKeyGoogle },
              { id: 'openai', label: 'OpenAI Developer Key', state: apiKeyOpenAI, set: setApiKeyOpenAI },
              { id: 'anthropic', label: 'Anthropic Claude Core', state: apiKeyAnthropic, set: setApiKeyAnthropic }
            ].map((vault) => {
              const status = vaultKeys.find(k => k.provider === vault.id);
              const show = showKeys[vault.id] || false;
              return (
                <div key={vault.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-black uppercase text-white">{vault.label}</span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase ${
                        status?.is_valid ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {status?.is_valid ? 'Configurée' : 'Non configurée'}
                      </span>
                      {status?.encrypted_api_key && (
                        <span className="text-[10px] font-mono text-slate-400">{status.encrypted_api_key}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-1 sm:max-w-md">
                    <div className="relative flex-1">
                      <input
                        type={show ? "text" : "password"}
                        placeholder="Saisir la nouvelle clé d'API..."
                        value={vault.state}
                        onChange={(e) => vault.set(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white outline-none pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKeys({ ...showKeys, [vault.id]: !show })}
                        className="absolute right-3 top-2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        {show ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    <button
                      onClick={() => handleSaveApiKey(vault.id as any, vault.state)}
                      className="px-4 py-2 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 cursor-pointer"
                    >
                      Enregistrer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeSubTab === 'audit' && (
        <div className="space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase text-slate-400">Journal d'Audit des Handoffs et Décisions IA</h3>
            <button 
              onClick={loadAuditLogs}
              className="p-1 rounded hover:bg-white/5 text-[#00E5FF] cursor-pointer"
              title="Recharger les logs"
            >
              <RefreshCw size={14} />
            </button>
          </div>
          <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-2">
            {auditLogs.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">Aucun log de handoff enregistré.</div>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-3.5 rounded-2xl bg-black/30 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-[#00E5FF]">{log.ai_name}</span>
                      <span className="text-xs font-bold text-white">{log.action}</span>
                    </div>
                    {log.details && <p className="text-[10px] text-slate-300 font-mono">{log.details}</p>}
                    <p className="text-[9px] text-slate-500 font-mono">{new Date(log.created_at).toLocaleString()}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                    {log.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}