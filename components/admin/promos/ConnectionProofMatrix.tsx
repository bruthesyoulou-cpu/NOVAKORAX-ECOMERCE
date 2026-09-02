'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { ShieldAlert, Database, CheckCircle, RefreshCw } from 'lucide-react';

interface MatrixRow {
  table: string;
  query: string;
  latencyMs: number | null;
  rlsStatus: string;
  isSuccess: boolean;
}

export default function ConnectionProofMatrix() {
  const [matrix, setMatrix] = useState<MatrixRow[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  const tablesToTest = [
    'promo_codes',
    'promo_code_redemptions',
    'group_buy_campaigns',
    'giveaways',
    'giveaway_entries'
  ];

  const runDiagnostics = async () => {
    setIsTesting(true);
    const results: MatrixRow[] = [];

    for (const table of tablesToTest) {
      const start = performance.now();
      try {
        const { error } = await supabase.from(table).select('id', { count: 'exact', head: true });
        const end = performance.now();
        
        results.push({
          table: `public.${table}`,
          query: `SELECT COUNT(*) FROM ${table}`,
          latencyMs: Math.round(end - start),
          rlsStatus: error ? `Bloqué: ${error.message}` : 'Lecture Autorisée (OK)',
          isSuccess: !error
        });
      } catch (err) {
        const end = performance.now();
        results.push({
          table: `public.${table}`,
          query: `SELECT COUNT(*) FROM ${table}`,
          latencyMs: Math.round(end - start),
          rlsStatus: 'Erreur Catch',
          isSuccess: false
        });
      }
    }

    setMatrix(results);
    setIsTesting(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  return (
    <div className="mt-12 bg-[#0A1F44] border border-[#00E5FF]/40 rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(0,229,255,0.1)]">
      <div className="bg-[#00E5FF]/10 p-4 border-b border-[#00E5FF]/20 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <ShieldAlert size={20} className="text-[#00E5FF]" />
          <h3 className="text-sm font-black uppercase text-[#00E5FF] tracking-widest">
            Diagnostic & Preuve Formelle de Connexion BDD
          </h3>
        </div>
        <button
          onClick={runDiagnostics}
          disabled={isTesting}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#00E5FF]/20 text-[#00E5FF] hover:bg-[#00E5FF]/30 transition-all rounded-lg text-xs font-bold disabled:opacity-50"
        >
          <RefreshCw size={14} className={isTesting ? 'animate-spin' : ''} />
          {isTesting ? 'Ping en cours...' : 'Relancer le Ping'}
        </button>
      </div>

      <div className="p-0 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-black/40 text-slate-400 uppercase font-mono">
            <tr>
              <th className="px-4 py-3">Table Testée</th>
              <th className="px-4 py-3">Requête de Contrôle</th>
              <th className="px-4 py-3 text-center">Temps (ms)</th>
              <th className="px-4 py-3">Droits RLS (Réponse)</th>
              <th className="px-4 py-3">Statut Réel</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-mono text-slate-300">
            {matrix.map((row, idx) => (
              <tr key={idx} className="hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 font-bold text-white flex items-center gap-2">
                  <Database size={12} className="text-slate-500" /> {row.table}
                </td>
                <td className="px-4 py-3 text-[#FF7A00]">{row.query}</td>
                <td className="px-4 py-3 text-center font-black">
                  {row.latencyMs !== null ? `${row.latencyMs}ms` : '---'}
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
                      <ShieldAlert size={12} /> Échec RLS / Manquante
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {matrix.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Initialisation du protocole de ping...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
