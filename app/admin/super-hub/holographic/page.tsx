'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import HolographicSettingsPanel from '@/components/admin/HolographicSettingsPanel';

export default function HolographicPage() {
  return (
    <div className="min-h-screen bg-[#0A1F44] text-white p-6 md:p-8 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-cyan-500/30 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl shadow-lg" style={{ background: 'linear-gradient(135deg, #00F0FF, #0077FF)', color: '#fff' }}>
            <Sparkles size={28} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              EXPÉRIENCE SPATIALE
              <span className="text-xs px-3 py-1 rounded-full font-mono font-bold tracking-widest uppercase" style={{ background: 'rgba(0,240,255,0.15)', color: '#00F0FF', border: '1px solid rgba(0,240,255,0.3)' }}>
                MODULE 09
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">Pilotage des réfractions clients et des thèmes adaptatifs en temps réel.</p>
          </div>
        </div>
        <Link href="/admin/super-hub" className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-slate-300 hover:text-white transition flex items-center gap-2">
          <ArrowLeft size={16} /> Retour au Super Hub
        </Link>
      </header>
      <HolographicSettingsPanel />
    </div>
  );
}
