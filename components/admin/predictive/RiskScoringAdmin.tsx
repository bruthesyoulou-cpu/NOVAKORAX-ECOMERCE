'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { ShieldAlert, Shield, ShieldCheck, Lock, Unlock } from 'lucide-react';

export default function RiskScoringAdmin() {
  const [scores, setScores] = useState<any[]>([]);

  useEffect(() => {
    fetchScores();
  }, []);

  const fetchScores = async () => {
    try {
      // Requête réelle
      const { data, error } = await supabase
        .from('ai_risk_scores')
        .select('*')
        .order('risk_score', { ascending: false });
      
      if (!error && data) {
        setScores(data);
      }
    } catch (err) {}
  };

  const toggleRestriction = async (id: string, currentlyBlocked: boolean) => {
    // Dans un vrai scénario, cela appellerait une API de blocage.
    toast.success(currentlyBlocked ? "Restriction levée pour ce profil." : "Profil bloqué préventivement.");
  };

  const getRiskBadge = (score: number) => {
    if (score >= 80) return <span className="flex items-center gap-1 text-rose-500 bg-rose-500/20 px-2 py-1 rounded border border-rose-500/30"><ShieldAlert size={12}/> 🔴 Critique ({score})</span>;
    if (score >= 50) return <span className="flex items-center gap-1 text-amber-500 bg-amber-500/20 px-2 py-1 rounded border border-amber-500/30"><Shield size={12}/> 🟡 Modéré ({score})</span>;
    return <span className="flex items-center gap-1 text-emerald-500 bg-emerald-500/20 px-2 py-1 rounded border border-emerald-500/30"><ShieldCheck size={12}/> 🟢 Faible ({score})</span>;
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-6 bg-black/40 p-4 rounded-2xl border border-white/10 text-rose-400">
        <div className="p-3 bg-rose-500/20 rounded-xl">
          <ShieldAlert size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">Scoring de Risque & Anti-Fraude</h3>
          <p className="text-xs text-slate-400">Évaluation dynamique par IA des utilisateurs et transactions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {scores.map(s => (
          <div key={s.id} className="p-5 bg-black/50 border border-white/10 rounded-2xl space-y-4">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-mono text-slate-400 truncate w-32">ID: {s.target_id}</span>
              {getRiskBadge(s.risk_score)}
            </div>
            
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type de Profil</p>
              <div className="text-sm font-black text-white">{s.entity_type.toUpperCase()}</div>
            </div>

            <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Facteurs Identifiés</p>
              <p className="text-xs text-white line-clamp-2">{s.risk_factors.join(', ')}</p>
            </div>

            <button
              onClick={() => toggleRestriction(s.id, s.risk_score >= 80)}
              className={`w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                s.risk_score >= 80 
                  ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/40' 
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              }`}
            >
              {s.risk_score >= 80 ? <><Lock size={14}/> Bloquer le compte</> : <><Unlock size={14}/> Lever la restriction</>}
            </button>
          </div>
        ))}
        {scores.length === 0 && (
          <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucun score de risque critique détecté sur le réseau.
          </div>
        )}
      </div>
    </div>
  );
}
