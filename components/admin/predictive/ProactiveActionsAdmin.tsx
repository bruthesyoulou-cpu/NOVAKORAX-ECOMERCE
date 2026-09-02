'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Zap, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function ProactiveActionsAdmin() {
  const [actions, setActions] = useState<any[]>([]);
  const [executingId, setExecutingId] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingActions();
  }, []);

  const fetchPendingActions = async () => {
    try {
      // Requête réelle
      const { data, error } = await supabase
        .from('ai_proactive_actions')
        .select('*')
        .eq('execution_status', 'pending')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setActions(data);
      }
    } catch (err) {}
  };

  const executeAction = async (id: string) => {
    setExecutingId(id);
    toast.info("Validation atomique de la remédiation en cours...");
    
    try {
      const { data, error } = await supabase.rpc('execute_proactive_remediation', { p_action_id: id });
      
      if (!error) {
        toast.success("⚡ Remédiation appliquée avec succès sur la plateforme !");
        setActions(actions.filter(a => a.id !== id));
      } else {
        toast.error(`Erreur d'exécution: ${error.message}`);
      }
    } catch (err) {
      toast.error("Erreur critique lors de l'appel RPC.");
    } finally {
      setExecutingId(null);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-6 bg-black/40 p-4 rounded-2xl border border-white/10 text-purple-400">
        <div className="p-3 bg-purple-500/20 rounded-xl">
          <Zap size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">Proactivité & Auto-Remédiation</h3>
          <p className="text-xs text-slate-400">Actions autonomes prêtes à être exécutées avec justification de l'IA.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {actions.map(a => (
          <div key={a.id} className="p-5 bg-black/50 border border-purple-500/20 hover:border-purple-500/40 transition-all rounded-2xl space-y-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                <h5 className="font-black text-sm text-white">{a.action_title}</h5>
              </div>
              <span className="px-2 py-1 rounded text-[9px] font-black uppercase bg-slate-800 text-slate-400">En Attente</span>
            </div>
            
            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
              <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Justification Technique IA</p>
              <p className="text-xs text-slate-300 italic">"{a.ai_justification}"</p>
            </div>

            <button
              onClick={() => executeAction(a.id)}
              disabled={executingId === a.id}
              className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-purple-600 to-[#00E5FF] text-white font-black text-xs uppercase tracking-wider hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {executingId === a.id ? <Zap size={16} className="animate-pulse" /> : <Sparkles size={16} />}
              {executingId === a.id ? 'Exécution en cours...' : '⚡ Exécuter cette Remédiation'}
            </button>
          </div>
        ))}
        {actions.length === 0 && (
          <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm flex flex-col items-center gap-2">
            <CheckCircle2 size={32} className="text-emerald-500/50" />
            Aucune action de remédiation en attente. Système optimal.
          </div>
        )}
      </div>
    </div>
  );
}
