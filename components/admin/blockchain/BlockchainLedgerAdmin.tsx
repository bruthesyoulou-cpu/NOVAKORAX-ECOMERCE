'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Database, Link2 } from 'lucide-react';

export default function BlockchainLedgerAdmin() {
  const [blocks, setBlocks] = useState<any[]>([]);

  useEffect(() => {
    fetchBlocks();
  }, []);

  const fetchBlocks = async () => {
    try {
      const { data, error } = await supabase
        .from('blockchain_ledger_blocks')
        .select('*')
        .order('block_index', { ascending: false });
      
      if (!error && data) {
        setBlocks(data);
      }
    } catch (err) {}
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-6 bg-black/40 p-4 rounded-2xl border border-white/10 text-[#00E5FF]">
        <div className="p-3 bg-[#00E5FF]/20 rounded-xl">
          <Database size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">Registre Blockchain Immuable</h3>
          <p className="text-xs text-slate-400">Blocs gravés, certifiés et hashés (SHA-256).</p>
        </div>
      </div>

      <div className="space-y-4">
        {blocks.map(b => (
          <div key={b.id} className="p-5 bg-black/50 border border-[#00E5FF]/20 rounded-2xl hover:border-[#00E5FF]/50 transition-all space-y-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-lg text-xs font-black uppercase bg-[#00E5FF] text-slate-950">
                  Bloc #{String(b.block_index).padStart(3, '0')}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {new Date(b.created_at).toLocaleString()}
                </span>
              </div>
              <span className="px-2 py-1 rounded text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {b.transaction_type}
              </span>
            </div>

            <div className="p-3 bg-white/5 rounded-xl border border-white/5 font-mono text-[11px] grid grid-cols-1 gap-1 break-all">
              <div className="text-slate-500 font-bold">HASH SHA-256 :</div>
              <div className="text-emerald-300">{b.block_hash}</div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-300 font-bold">
              <Link2 size={14} className="text-[#00E5FF]" /> 
              Don certifié : <span className="text-white">{Number(b.certified_amount).toLocaleString()} FCFA</span>
            </div>
          </div>
        ))}
        {blocks.length === 0 && (
          <div className="p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucun bloc enregistré sur la blockchain FHT.
          </div>
        )}
      </div>
    </div>
  );
}
