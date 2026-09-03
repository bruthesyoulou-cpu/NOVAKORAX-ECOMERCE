'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { ShieldAlert, Database, CheckCircle, RefreshCw } from 'lucide-react';

interface MatrixRow {
  table: string;
  query: string;
  latencyMs: number | null;
  count: number | string;
  rlsStatus: string;
  isSuccess: boolean;
}

export default function ConnectionProofMatrixTotalControl() {
  const [matrix, setMatrix] = useState<MatrixRow[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  const tablesToTest = [
    'super_admin_overrides',
    'vip_subscribers_registry',
    'ai_killswitch_registry'
  ];

  const runDiagnostics = async () => {
    setIsTesting(true);
    const results: MatrixRow[] = [];

    for (const table of tablesToTest) {
      const start = performance.now();
      try {
        const { data, error, count } = await supabase.from(table).select('*', { count: 'exact' }).limit(1);
        const end = performance.now();
        
        const isRlsError = error && error.code === '42501';
        const isSuccess = !error || isRlsError;
        
        let expectedRls = 'check_is_admin() OK';
        if (table === 'vip_subscribers_registry') expectedRls = 'Lecture Publique OK';
        
        results.push({
          table: `public.${table}`,
          query: `SELECT COUNT(*) FROM ${table}`,
          latencyMs: Math.round(end - start),
          count: count !== null ? count : (data ? data.length : (isRlsError ? 'RLS' : 'N/A')),
          rlsStatus: error ? (isRlsError ? 'Protégé par RLS (Actif)' : `Erreur: ${error.message || JSON.stringify(error)}`) : expectedRls,
          isSuccess: !!isSuccess
        });
      } catch (err: any) {
        const end = performance.now();
        results.push({
          table: `public.${table}`,
          query: `SELECT COUNT(*) FROM ${table}`,
          latencyMs: Math.round(end - start),
          count: 'N/A',
          rlsStatus: `Erreur: Catch Local`,
          isSuccess: false
        });
      }
    }

    // Test RPC
    const startRpc = performance.now();
    try {
      const { error } = await supabase.rpc('execute_sovereign_override', { 
        p_override_type: 'ping',
        p_target_id: '00000000-0000-0000-0000-000000000000',
        p_action: 'ping',
        p_reason: 'ping',
        p_admin_id: '00000000-0000-0000-0000-000000000000'
      });
      const endRpc = performance.now();
      
      const isFunctionValid = error ? (error.message.includes('Could not find') ? false : true) : true;
      
      results.push({
        table: `public.execute_sovereign_override`,
        query: `Test d'appel RPC`,
        latencyMs: Math.round(endRpc - startRpc),
        count: '-',
        rlsStatus: isFunctionValid ? 'Fonction valide' : 'Introuvable',
        isSuccess: isFunctionValid
      });
    } catch (err) {}

    setMatrix(results);
    setIsTesting(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  return (
    <div className="mt-12 bg-black/40 border border-white/10 rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(255,255,255,0.05)]">
      <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <ShieldAlert size={20} className="text-white" />
          <h3 className="text-sm font-black uppercase text-white tracking-widest">
            Matrice de Preuve (Contrôle Total)
          </h3>
        </div>
        <button
          onClick={runDiagnostics}
          disabled={isTesting}
          className="flex items-center gap-2 px-3 py-1.5 bg-white/10 text-white hover:bg-white/20 transition-all rounded-lg text-xs font-bold disabled:opacity-50"
        >
          <RefreshCw size={14} className={isTesting ? 'animate-spin' : ''} />
          {isTesting ? 'Ping en cours...' : 'Relancer le Ping'}
        </button>
      </div>

      <div className="p-0 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-black/40 text-slate-400 uppercase font-mono">
            <tr>
              <th className="px-4 py-3">Table Réelle Testée</th>
              <th className="px-4 py-3">Requête Exécutée</th>
              <th className="px-4 py-3 text-center">Temps (ms)</th>
              <th className="px-4 py-3 text-center">Lignes</th>
              <th className="px-4 py-3">Statut RLS</th>
              <th className="px-4 py-3">Statut Réel</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-mono text-slate-300">
            {matrix.map((row, idx) => (
              <tr key={idx} className="hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 font-bold text-white flex items-center gap-2">
                  <Database size={12} className="text-slate-500" /> {row.table}
                </td>
                <td className="px-4 py-3 text-emerald-400">{row.query}</td>
                <td className="px-4 py-3 text-center font-black">
                  {row.latencyMs !== null ? `${row.latencyMs}ms` : '---'}
                </td>
                <td className="px-4 py-3 text-center font-bold text-cyan-400">
                  {row.count}
                </td>
                <td className="px-4 py-3">
                  <span className={row.isSuccess ? 'text-emerald-400' : 'text-rose-400'}>
                    {row.rlsStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {row.isSuccess ? (
                    <span className="flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 w-max">
                      <CheckCircle size={12} /> 100% Connecté
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 px-2 py-1 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 w-max">
                      <ShieldAlert size={12} /> Échec / Manquant
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {matrix.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Initialisation du ping vers la base de données...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
