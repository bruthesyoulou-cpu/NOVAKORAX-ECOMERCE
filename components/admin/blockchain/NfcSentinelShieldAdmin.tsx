'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { ShieldAlert, AlertTriangle, ShieldOff } from 'lucide-react';

export default function NfcSentinelShieldAdmin() {
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const { data, error } = await supabase
        .from('nfc_sentinel_alerts')
        .select('*')
        .eq('is_resolved', false)
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setAlerts(data);
      }
    } catch (err) {}
  };

  const handleRevoke = async (alertId: string, tagId: string) => {
    toast.info("Révocation du certificat NFC en cours...");
    try {
      // 1. Révoquer la puce
      const { error: revokeError } = await supabase
        .from('nfc_tags_registry')
        .update({ is_active: false, status: 'Révoqué' })
        .eq('id', tagId);
        
      if (!revokeError) {
        // 2. Marquer l'alerte comme résolue
        await supabase
          .from('nfc_sentinel_alerts')
          .update({ is_resolved: true })
          .eq('id', alertId);
          
        toast.success("⛔ Certificat NFC révoqué avec succès ! Menace écartée.");
        fetchAlerts();
      } else {
        toast.error(`Erreur lors de la révocation: ${revokeError.message}`);
      }
    } catch (err) {}
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-6 bg-rose-500/10 p-4 rounded-2xl border border-rose-500/20 text-rose-500">
        <div className="p-3 bg-rose-500/20 rounded-xl">
          <ShieldAlert size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">Sentinelle Anti-Contrefaçon</h3>
          <p className="text-xs text-rose-400">Détection d'anomalies de scan, clonage suspect et géolocalisations incohérentes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {alerts.map(a => (
          <div key={a.id} className="p-5 bg-rose-950/20 border border-rose-500/30 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <AlertTriangle size={18} className="text-rose-500" />
                <h5 className="font-black text-sm text-white uppercase">{a.anomaly_type}</h5>
              </div>
              <p className="text-xs text-rose-200/80">{a.details}</p>
              <p className="text-[10px] font-mono text-slate-500">Tag concerné ID : {a.tag_id}</p>
            </div>
            
            <button
              onClick={() => handleRevoke(a.id, a.tag_id)}
              className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-rose-500 text-white hover:bg-rose-600 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(244,63,94,0.4)]"
            >
              <ShieldOff size={16} /> ⛔ Révoquer ce Certificat
            </button>
          </div>
        ))}
        {alerts.length === 0 && (
          <div className="p-8 text-center border border-emerald-500/20 bg-emerald-500/5 rounded-2xl text-emerald-400 text-sm font-bold flex flex-col items-center justify-center gap-2">
            <ShieldAlert size={32} className="opacity-50" />
            Aucune anomalie détectée. Bouclier Sentinelle actif et réseau sécurisé.
          </div>
        )}
      </div>
    </div>
  );
}
