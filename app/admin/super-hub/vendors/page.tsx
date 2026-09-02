'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import VendorApprovalPanel from '@/components/admin/VendorApprovalPanel';

export default function VendorSuperHubPage() {
  return (
    <div className="min-h-screen bg-[#0A1F44] text-white p-6 md:p-8 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-500/30 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl shadow-lg" style={{ background: 'linear-gradient(135deg, #10B981, #059669)', color: '#fff' }}>
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              SUPERVISION MARCHANDS
              <span className="text-xs px-3 py-1 rounded-full font-mono font-bold tracking-widest uppercase" style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)' }}>
                MODULE 10
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">SAS de validation KYC et arbitrage IA Heaven Terrence en 48H.</p>
          </div>
        </div>
        <Link href="/admin/super-hub" className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-slate-300 hover:text-white transition flex items-center gap-2">
          <ArrowLeft size={16} /> Retour au Super Hub
        </Link>
      </header>

      {/* Le SAS de validation */}
      <VendorApprovalPanel />
    </div>
  );
}
