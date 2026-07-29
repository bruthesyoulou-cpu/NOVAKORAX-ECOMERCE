'use client';

import React from 'react';
import { Cpu, ExternalLink, ShieldCheck } from 'lucide-react';

type DeliveryBlockchainBadgeProps = {
  hash: string;
  timestamp?: number;
};

export default function DeliveryBlockchainBadge({ hash, timestamp = Date.now() }: DeliveryBlockchainBadgeProps) {
  return (
    <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
          <Cpu size={16} />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Blockchain FHT</span>
            <ShieldCheck size={14} className="text-emerald-400" />
          </div>
          <p className="text-[10px] font-mono text-slate-400 truncate max-w-[180px] sm:max-w-xs">{hash}</p>
        </div>
      </div>
      <span className="text-[10px] px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">
        Certifié 🟢
      </span>
    </div>
  );
}