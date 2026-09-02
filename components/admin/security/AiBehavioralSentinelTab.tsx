'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Cpu, AlertTriangle, ShieldOff, CheckCircle } from 'lucide-react';

export default function AiBehavioralSentinelTab() {
  const [anomalies, setAnomalies] = useState<any[]>([]);

  useEffect(() => {
    fetchAnomalies();
  }, []);

  const fetchAnomalies = async () => {
    try {
      const { data, error } = await supabase
        .from('ai_behavioral_anomalies')
        .select('*')
        .order('detected_at', { ascending: false });
        
      if (!error && data) {
        setAnomalies(data);
      }
    } catch (err) {}
  };

  const handleRevokeSession = async (id: string, userId: string) => {
    try {
      // Marque l'anomalie comme neutralisée
      const { error } = await supabase
        .from('ai_behavioral_anomalies')
        .update({ is_resolved: true })
        .eq('id', id);
        
      if (!error) {
        toast.success(`Session neutralisée pour l'utilisateur ${userId}`);
        fetchAnomalies();
      }
    } catch (err) {}
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 bg-black/40 p-4 rounded-2xl border border-white/10 text-cyan-500">
        <div className="p-3 bg-cyan-500/20 rounded-xl">
          <Cpu size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">IA Master : Sentinelle Comportementale</h3>
          <p className="text-xs text-slate-400">Analyse heuristique des connexions, Impossible Travel et empreintes réseau suspectes.</p>
        </div>
      </div>

      <div className="space-y-4">
        {anomalies.map(anomaly => (
          <div key={anomaly.id} className={`p-5 rounded-2xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
            anomaly.is_resolved ? 'bg-black/30 border-white/5 opacity-60' : 'bg-rose-950/20 border-rose-500/30'
          }`}>
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                {anomaly.is_resolved ? <CheckCircle size={16} className="text-emerald-500" /> : <AlertTriangle size={16} className="text-rose-500" />}
                <h5 className={`font-black text-sm uppercase ${anomaly.is_resolved ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {anomaly.anomaly_type}
                </h5>
              </div>
              <p className="text-xs text-slate-300">{anomaly.details}</p>
              <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500">
                <span>User: {anomaly.user_id}</span>
                <span>Date: {new Date(anomaly.detected_at).toLocaleString()}</span>
              </div>
            </div>
            
            {!anomaly.is_resolved && (
              <button
                onClick={() => handleRevokeSession(anomaly.id, anomaly.user_id)}
                className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                <ShieldOff size={16} /> Forcer Déconnexion
              </button>
            )}
          </div>
        ))}
        {anomalies.length === 0 && (
          <div className="p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucune anomalie comportementale détectée par l'IA Master.
          </div>
        )}
      </div>
    </div>
  );
}
