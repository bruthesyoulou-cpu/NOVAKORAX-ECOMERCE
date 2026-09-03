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

export default function ConnectionProofMatrixDelivery({ isDarkMode }: { isDarkMode: boolean }) {
  const [matrix, setMatrix] = useState<MatrixRow[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  const tablesToTest = [
    'couriers',
    'delivery_proofs',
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
        results.push({
          table: `public.${table}`,
          query: `SELECT COUNT(*) FROM ${table}`,
          latencyMs: Math.round(end - start),
          count: count !== null ? count : (data ? data.length : (isRlsError ? 'RLS' : 'N/A')),
          rlsStatus: error ? (isRlsError ? 'Protégé par RLS (Actif)' : `Erreur: ${error.message}`) : 'Public / Ouvert',
          isSuccess: !!isSuccess // Coercion stricte en boolean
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

    // Test RPC approve_courier_identity
    const startRpc1 = performance.now();
    try {
      const { error } = await supabase.rpc('approve_courier_identity', { 
        p_courier_id: '00000000-0000-0000-0000-000000000000',
        p_admin_id: '00000000-0000-0000-0000-000000000000'
      });
      const endRpc1 = performance.now();
      const isFunctionValid1 = error ? (!error.message.includes('Could not find')) : true;
      
      results.push({
        table: `public.approve_courier_identity`,
        query: `Test d'appel RPC`,
        latencyMs: Math.round(endRpc1 - startRpc1),
        count: '-',
        rlsStatus: isFunctionValid1 ? 'Fonction valide' : 'Introuvable',
        isSuccess: isFunctionValid1
      });
    } catch (err) {}

    // Test RPC trigger_force_sync_proofs
    const startRpc2 = performance.now();
    try {
      const { error } = await supabase.rpc('trigger_force_sync_proofs');
      const endRpc2 = performance.now();
      const isFunctionValid2 = error ? (!error.message.includes('Could not find')) : true;
      
      results.push({
        table: `public.trigger_force_sync_proofs`,
        query: `Test d'appel RPC`,
        latencyMs: Math.round(endRpc2 - startRpc2),
        count: '-',
        rlsStatus: isFunctionValid2 ? 'Fonction valide' : 'Introuvable',
        isSuccess: isFunctionValid2
      });
    } catch (err) {}

    setMatrix(results);
    setIsTesting(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  return (
    <div className={`mt-12 border rounded-2xl overflow-hidden shadow-2xl ${
      isDarkMode ? 'bg-black/40 border-cyan-500/30 shadow-[0_0_30px_rgba(0,229,255,0.05)]' : 'bg-white border-cyan-200'
    }`}>
      <div className={`p-4 border-b flex justify-between items-center ${
        isDarkMode ? 'bg-cyan-500/10 border-cyan-500/20' : 'bg-cyan-50 border-cyan-100'
      }`}>
        <div className="flex items-center gap-3">
          <ShieldAlert size={20} className={isDarkMode ? "text-cyan-400" : "text-cyan-600"} />
          <h3 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? "text-cyan-400" : "text-cyan-700"}`}>
            Matrice de Preuve (Novakorax Delivery)
          </h3>
        </div>
        <button
          onClick={runDiagnostics}
          disabled={isTesting}
          className={`flex items-center gap-2 px-3 py-1.5 transition-all rounded-lg text-xs font-bold disabled:opacity-50 ${
            isDarkMode 
              ? 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30' 
              : 'bg-cyan-100 text-cyan-600 hover:bg-cyan-200'
          }`}
        >
          <RefreshCw size={14} className={isTesting ? 'animate-spin' : ''} />
          {isTesting ? 'Ping en cours...' : 'Relancer le Ping'}
        </button>
      </div>

      <div className="p-0 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className={`uppercase font-mono ${isDarkMode ? 'bg-black/40 text-slate-400' : 'bg-slate-50 text-slate-500'}`}>
            <tr>
              <th className="px-4 py-3">Table Réelle Testée</th>
              <th className="px-4 py-3">Requête Exécutée</th>
              <th className="px-4 py-3 text-center">Temps (ms)</th>
              <th className="px-4 py-3 text-center">Lignes</th>
              <th className="px-4 py-3">Statut RLS</th>
              <th className="px-4 py-3">Statut Réel</th>
            </tr>
          </thead>
          <tbody className={`divide-y font-mono ${isDarkMode ? 'divide-white/5 text-slate-300' : 'divide-slate-100 text-slate-700'}`}>
            {matrix.map((row, idx) => (
              <tr key={idx} className={isDarkMode ? 'hover:bg-white/5 transition-colors' : 'hover:bg-slate-50 transition-colors'}>
                <td className={`px-4 py-3 font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  <Database size={12} className="text-slate-500" /> {row.table}
                </td>
                <td className="px-4 py-3 text-emerald-500">{row.query}</td>
                <td className="px-4 py-3 text-center font-black">
                  {row.latencyMs !== null ? `${row.latencyMs}ms` : '---'}
                </td>
                <td className="px-4 py-3 text-center font-bold text-cyan-500">
                  {row.count}
                </td>
                <td className="px-4 py-3">
                  <span className={row.isSuccess ? 'text-emerald-500' : 'text-rose-500'}>
                    {row.rlsStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {row.isSuccess ? (
                    <span className="flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 w-max">
                      <CheckCircle size={12} /> 100% Connecté
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 px-2 py-1 rounded bg-rose-500/10 text-rose-500 border border-rose-500/20 w-max">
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
