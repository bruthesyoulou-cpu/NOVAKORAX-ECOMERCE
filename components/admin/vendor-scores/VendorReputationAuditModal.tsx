'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Clock, TrendingUp, TrendingDown, Activity } from 'lucide-react';

type HistoryLog = {
  id: string;
  shop_id: string;
  previous_score: number;
  new_score: number;
  reason: string;
  created_at: string;
  shops: {
    name: string;
  } | null;
};

export default function VendorReputationAuditModal() {
  const [logs, setLogs] = useState<HistoryLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('vendor_score_history')
        .select(`
          *,
          shops (name)
        `)
        .order('created_at', { ascending: false })
        .limit(20);
      
      if (data && !error) {
        setLogs(data as unknown as HistoryLog[]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 animate-pulse font-mono text-sm">Chargement de l'audit de réactivité...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
          <Clock size={20} />
        </div>
        <div>
          <h4 className="text-sm font-black uppercase text-white">Audit de Réactivité & Cadence d'Expédition</h4>
          <p className="text-[10px] text-slate-400 font-mono">Journal d'évolution des scores par l'IA Master</p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-white/5 text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Boutique</th>
                <th className="px-4 py-3">Variation</th>
                <th className="px-4 py-3">Justification IA Master</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-black/20">
              {logs.map((log) => {
                const diff = log.new_score - log.previous_score;
                const isUp = diff > 0;
                const isDown = diff < 0;

                return (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-400">
                      {new Date(log.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="px-4 py-3 font-bold text-white">
                      {log.shops?.name || 'Inconnue'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {isUp && <TrendingUp size={14} className="text-emerald-400" />}
                        {isDown && <TrendingDown size={14} className="text-rose-400" />}
                        {!isUp && !isDown && <Activity size={14} className="text-slate-400" />}
                        
                        <span className={isUp ? 'text-emerald-400 font-bold' : isDown ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                          {diff > 0 ? `+${diff}` : diff} pts
                        </span>
                        <span className="text-[10px] text-slate-500">({log.new_score})</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {log.reason}
                    </td>
                  </tr>
                );
              })}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500 border-none">
                    Aucun historique d'audit disponible.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
