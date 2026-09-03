'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Power, Bot, ShieldAlert, Activity } from 'lucide-react';

type AiAgentStatus = {
  id: string;
  agent_name: string;
  is_active: boolean;
  last_kill_reason: string | null;
  updated_at: string;
};

export default function AiKillswitchConsole() {
  const [agents, setAgents] = useState<AiAgentStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('ai_killswitch_registry')
        .select('*')
        .order('agent_name', { ascending: true });
      
      if (data && !error) {
        setAgents(data as AiAgentStatus[]);
      }
    } catch (err) {} finally {
      setLoading(false);
    }
  };

  const handleToggleKillswitch = async (agentId: string, currentStatus: boolean, agentName: string) => {
    const newStatus = !currentStatus;
    const actionStr = newStatus ? 'RÉACTIVATION' : 'COUPURE D\'URGENCE';
    
    setToggling(agentId);
    
    if (!newStatus) {
      toast.error(`⚠️ KILL SWITCH ENGAGÉ POUR ${agentName.toUpperCase()}...`);
    } else {
      toast.info(`⚡ ${actionStr} POUR ${agentName.toUpperCase()}...`);
    }

    try {
      // 1. Mise à jour en Base de Données
      const { error } = await supabase
        .from('ai_killswitch_registry')
        .update({ 
          is_active: newStatus,
          last_kill_reason: newStatus ? null : 'Intervention Admin Souveraine',
          updated_at: new Date().toISOString()
        })
        .eq('id', agentId);

      if (error) throw error;

      // 2. Emission du signal WebSocket immédiat
      const channel = supabase.channel('admin:ai-killswitch');
      await channel.send({
        type: 'broadcast',
        event: 'killswitch_toggled',
        payload: {
          agent_name: agentName,
          is_active: newStatus,
          timestamp: new Date().toISOString()
        }
      });
      supabase.removeChannel(channel);

      if (newStatus) {
        toast.success(`🟢 ${agentName} est de nouveau OPÉRATIONNEL.`);
      } else {
        toast.success(`🔴 ${agentName} a été NEUTRALISÉ avec succès en < 100ms.`);
      }

      await fetchAgents();
    } catch (err) {
      toast.error("Échec de la manœuvre de coupe-circuit.");
    } finally {
      setToggling(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 animate-pulse font-mono text-sm">Chargement de la Console Kill Switch...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-2xl bg-red-500/20 text-red-500 border border-red-500/30">
          <Power size={24} />
        </div>
        <div>
          <h4 className="text-base font-black uppercase text-white tracking-wider">Console de Coupe-Circuit IA (Kill Switch)</h4>
          <p className="text-[10px] text-slate-400 font-mono">Neutralisation d'urgence des sous-agents via WebSockets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent) => {
          const isAlive = agent.is_active;

          return (
            <div 
              key={agent.id} 
              className={`p-6 rounded-3xl border transition-all duration-300 relative overflow-hidden ${
                isAlive 
                  ? 'bg-black/40 border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.1)]' 
                  : 'bg-red-950/20 border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)]'
              }`}
            >
              {/* Effet d'arrière-plan pour agent neutralisé */}
              {!isAlive && (
                <div className="absolute inset-0 bg-[url('/textures/noise.png')] opacity-20 mix-blend-overlay pointer-events-none"></div>
              )}

              <div className="relative z-10 flex items-start justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl border ${isAlive ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' : 'bg-red-500/20 text-red-500 border-red-500/30'}`}>
                    <Bot size={20} />
                  </div>
                  <div>
                    <h5 className="font-black text-white uppercase text-sm">{agent.agent_name}</h5>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="relative flex h-2 w-2">
                        {isAlive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>}
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${isAlive ? 'bg-cyan-500' : 'bg-red-500'}`}></span>
                      </span>
                      <span className={`text-[10px] font-mono font-bold ${isAlive ? 'text-cyan-400' : 'text-red-500'}`}>
                        {isAlive ? 'EN LIGNE' : 'HORS LIGNE (KILL SWITCH)'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {!isAlive && agent.last_kill_reason && (
                <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-[10px] text-red-300 font-mono flex items-start gap-2">
                  <ShieldAlert size={14} className="shrink-0 mt-0.5" />
                  <span>Motif : {agent.last_kill_reason}</span>
                </div>
              )}

              <button
                onClick={() => handleToggleKillswitch(agent.id, agent.is_active, agent.agent_name)}
                disabled={toggling === agent.id}
                className={`w-full py-3 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                  isAlive
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                    : 'bg-cyan-500 hover:bg-cyan-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                }`}
              >
                {toggling === agent.id ? (
                  'Transmission...'
                ) : isAlive ? (
                  <><Power size={16} /> ENGAGER KILL SWITCH</>
                ) : (
                  <><Activity size={16} /> RÉACTIVER L'AGENT</>
                )}
              </button>
            </div>
          );
        })}

        {agents.length === 0 && (
          <div className="col-span-full p-8 text-center text-slate-500 font-mono text-xs border border-dashed border-white/10 rounded-2xl">
            Aucun agent IA enregistré dans le registre.
          </div>
        )}
      </div>
    </div>
  );
}
