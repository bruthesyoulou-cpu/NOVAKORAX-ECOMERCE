'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { ShieldAlert, History, AlertTriangle, Zap } from 'lucide-react';

type OverrideLog = {
  id: string;
  override_type: string;
  target_id: string;
  action_taken: string;
  reason: string;
  admin_id: string;
  created_at: string;
};

export default function TotalControlMasterAdmin() {
  const [logs, setLogs] = useState<OverrideLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [overrideType, setOverrideType] = useState('force_payout');
  const [targetId, setTargetId] = useState('');
  const [reasonText, setReasonText] = useState('');

  useEffect(() => {
    fetchOverrides();
  }, []);

  const fetchOverrides = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('super_admin_overrides')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (data && !error) {
        setLogs(data as OverrideLog[]);
      }
    } catch (err) {} finally {
      setLoading(false);
    }
  };

  const handleExecuteOverride = async () => {
    if (!targetId || !reasonText) {
      toast.error('Veuillez remplir l\'ID cible et la raison souveraine.');
      return;
    }

    setSubmitting(true);
    toast.info("🛡️ IA Master : Exécution de l'ordre souverain en cours...");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const adminId = user?.id || '00000000-0000-0000-0000-000000000000';

      const { error } = await supabase.rpc('execute_sovereign_override', {
        p_override_type: overrideType,
        p_target_id: targetId,
        p_action: overrideType === 'force_payout' ? 'Libération manuelle des fonds' : 'Forçage de statut / Annulation',
        p_reason: reasonText,
        p_admin_id: adminId
      });

      if (!error) {
        toast.success('⚡ Décision souveraine appliquée avec succès.');
        setTargetId('');
        setReasonText('');
        await fetchOverrides();
      } else {
        toast.error(`Échec de l'override: ${error.message}`);
      }
    } catch (err) {} finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
          <ShieldAlert size={24} />
        </div>
        <div>
          <h4 className="text-base font-black uppercase text-white tracking-wider">Gouvernance Souveraine & Veto</h4>
          <p className="text-[10px] text-slate-400 font-mono">Bypass RLS, décisions de haut niveau et libération de fonds</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulaire d'intervention d'urgence */}
        <div className="lg:col-span-1 p-5 rounded-2xl bg-black/40 border border-rose-500/30 space-y-4 shadow-[0_0_20px_rgba(244,63,94,0.1)]">
          <h5 className="text-xs font-black uppercase text-rose-400 flex items-center gap-2">
            <AlertTriangle size={14} /> Intervention d'Urgence
          </h5>
          
          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase">Type d'Action (Veto)</label>
              <select 
                value={overrideType}
                onChange={(e) => setOverrideType(e.target.value)}
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500/50"
              >
                <option value="force_payout">Libération Manuelle des Fonds (Séquestre)</option>
                <option value="cancel_order">Annulation Forcée de Commande</option>
                <option value="force_shop_status">Forçage de Statut Boutique</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase">ID Cible (Commande, Boutique...)</label>
              <input 
                type="text" 
                placeholder="UUID de la cible"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500/50 placeholder-slate-600 font-mono"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase">Raison de l'Override</label>
              <textarea 
                rows={3}
                placeholder="Explication pour le journal d'audit souverain..."
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500/50 placeholder-slate-600 resize-none"
              />
            </div>

            <button
              onClick={handleExecuteOverride}
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs font-black uppercase transition-all shadow-[0_0_15px_rgba(225,29,72,0.4)] flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? 'Exécution...' : <><Zap size={14} /> Exécuter l'Ordre Suprême</>}
            </button>
          </div>
        </div>

        {/* Historique des décisions */}
        <div className="lg:col-span-2 rounded-2xl bg-black/20 border border-white/10 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-white/10 bg-white/5 flex items-center gap-2">
            <History size={16} className="text-slate-400" />
            <h5 className="text-xs font-black uppercase text-slate-300">Journal des Décisions Administratives</h5>
          </div>
          
          <div className="flex-1 overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-slate-400 animate-pulse font-mono text-xs">Chargement du journal...</div>
            ) : (
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-black/40 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Cible</th>
                    <th className="px-4 py-3">Action & Motif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-slate-400">
                        {new Date(log.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
                          {log.override_type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-cyan-400 truncate max-w-[100px]" title={log.target_id}>
                        {log.target_id.substring(0,8)}...
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        <span className="font-bold text-white block">{log.action_taken}</span>
                        <span className="text-[10px] text-slate-500 mt-1 block italic">{log.reason}</span>
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-500 border-none">
                        Aucun override consigné dans le journal.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
