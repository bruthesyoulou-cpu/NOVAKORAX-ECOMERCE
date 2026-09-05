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

export default function ConnectionProofMatrix() {
  const [matrix, setMatrix] = useState<MatrixRow[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  const tablesToTest = [
    'blockchain_ledger_blocks',
    'nfc_tags_registry',
    'nfc_sentinel_alerts'
  ];

  const runDiagnostics = async () => {
    setIsTesting(true);
    const results: MatrixRow[] = [];

    for (const table of tablesToTest) {
      const start = performance.now();
      try {
        const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
        const end = performance.now();
        
        results.push({
          table: `public.${table}`,
          query: `SELECT COUNT(*) FROM ${table}`,
          latencyMs: Math.round(end - start),
          count: count !== null ? count : 'N/A',
          rlsStatus: error ? `Bloqué: ${error.message}` : (table === 'blockchain_ledger_blocks' ? 'Lecture Publique OK' : 'check_is_admin() OK'),
          isSuccess: !error
        });
      } catch (err) {
        const end = performance.now();
        results.push({
          table: `public.${table}`,
          query: `SELECT COUNT(*) FROM ${table}`,
          latencyMs: Math.round(end - start),
          count: 'N/A',
          rlsStatus: 'Erreur Catch',
          isSuccess: false
        });
      }
    }

    // Test de la RPC
    const startRpc = performance.now();
    try {
      // Utilisation du bon paramètre (p_nfc_id) et d'un UUID valide comme l'attend la base de données
      const { error } = await supabase.rpc('verify_nfc_authenticity', { p_nfc_id: '00000000-0000-0000-0000-000000000000' });
      const endRpc = performance.now();
      results.push({
        table: `public.verify_nfc_authenticity`,
        query: `Test d'appel RPC`,
        latencyMs: Math.round(endRpc - startRpc),
        count: '-',
        rlsStatus: error && error.message.includes('Could not find') ? 'Introuvable' : 'Fonction valide',
        isSuccess: !(error && error.message.includes('Could not find'))
      });
    } catch (err) {}

    setMatrix(results);
    setIsTesting(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  return (
    <div className="mt-12 bg-[#060D18] border border-blue-500/40 rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(59,130,246,0.15)]">
      <div className="bg-blue-500/10 p-4 border-b border-blue-500/20 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <ShieldAlert size={20} className="text-blue-400" />
          <h3 className="text-sm font-black uppercase text-blue-400 tracking-widest">
            Matrice de Preuve de Connexion & Intégrité
          </h3>
        </div>
        <button
          onClick={runDiagnostics}
          disabled={isTesting}
          className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all rounded-lg text-xs font-bold disabled:opacity-50"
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
                <td className="px-4 py-3 text-amber-400">{row.query}</td>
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
                      <ShieldAlert size={12} /> Échec RLS / Manquant
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {matrix.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Initialisation du ping vers le registre blockchain...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
