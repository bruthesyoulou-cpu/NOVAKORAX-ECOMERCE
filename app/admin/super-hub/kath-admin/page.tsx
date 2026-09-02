'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Brain } from 'lucide-react';
import KathInsightsPanel from '@/components/admin/KathInsightsPanel';

export default function AdminKathAdminSuperHubPage() {
  return (
    <div className="min-h-screen bg-[#0A1F44] text-white p-6 md:p-8 space-y-8">
      {/* En-Tête du Super Hub Admin KATH */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-purple-500/30 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl shadow-lg" style={{ background: 'linear-gradient(135deg, #9D00FF, #6D00CC)', color: '#fff' }}>
            <Brain size={28} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              KATH — ASSISTANTE IA ADMIN
              <span className="text-xs px-3 py-1 rounded-full font-mono font-bold tracking-widest uppercase" style={{ background: 'rgba(157,0,255,0.15)', color: '#9D00FF', border: '1px solid rgba(157,0,255,0.3)' }}>
                MODULE 08 • PRÉDICTIF
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Recommandations proactives, prédictions 48H et déclencheurs d&apos;actions intelligentes pilotés par l&apos;IA KATH.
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

      {/* Module Principal KATH */}
      <KathInsightsPanel />
    </div>
  );
}
