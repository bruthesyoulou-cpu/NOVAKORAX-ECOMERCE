'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, DollarSign, ShieldCheck, Scale, Lock, HeartHandshake } from 'lucide-react';
import AdminFinancesTab from '@/components/admin/finances/AdminFinancesTab';

export default function AdminFinancesSuperHubPage() {
  return (
    <div className="min-h-screen bg-[#0A1F44] text-white p-6 md:p-8 space-y-8">
      {/* En-Tête du Super Hub Admin Finances */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-cyan-500/30 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-lg">
            <DollarSign size={28} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              SUPER HUB FINANCES & ARBITRAGE
              <span className="text-xs px-3 py-1 bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30 rounded-full font-mono font-bold tracking-widest uppercase">
                MODULE 23 • TEMPS RÉEL
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Trésorerie globale, séquestres (Escrow), arbitrage souverain des litiges et tontines solidaires FHT.
            </p>
          </div>
        </div>

        {/* Bouton Retour Hub Central */}
        <Link
          href="/admin/super-hub"
          className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-slate-300 hover:text-white transition flex items-center gap-2"
        >
          <ArrowLeft size={16} />
          Retour au Super Hub
        </Link>
      </header>

      {/* Module Principal Finances */}
      <AdminFinancesTab isDarkMode={true} />
    </div>
  );
}
