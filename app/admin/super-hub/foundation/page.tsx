'use client';

import React, { useState } from 'react';
import { Heart, Box, Scale } from 'lucide-react';
import FhtCampaignsAdmin from '@/components/admin/fht/FhtCampaignsAdmin';
import FhtLaunchpadAdmin from '@/components/admin/fht/FhtLaunchpadAdmin';
import FhtGovernanceAdmin from '@/components/admin/fht/FhtGovernanceAdmin';
import ConnectionProofMatrix from '@/components/admin/fht/ConnectionProofMatrix';

export default function FoundationHubPage() {
  const [activeTab, setActiveTab] = useState<'campaigns' | 'launchpad' | 'governance'>('campaigns');

  return (
    <div className="min-h-screen bg-[#060D18] text-white p-4 md:p-8">
      
      {/* HEADER */}
      <header className="mb-8 border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-rose-500/20 rounded-2xl border border-rose-500/30 text-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
            <Heart size={32} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight flex items-center gap-3 text-white">
              Fondation FHT — Heaven Terrence
              <span className="text-xs px-3 py-1 rounded-full border border-white/20 bg-white/5 font-mono text-slate-300">MODULE 14</span>
            </h1>
            <p className="text-sm text-slate-400 mt-2 font-bold tracking-wider">
              Gestion des actions humanitaires, collectes et reversements automatiques
            </p>
            <div className="mt-3 flex items-center">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ((o)) Base de données synchronisée
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* TABS NAVIGATION */}
      <div className="flex overflow-x-auto gap-2 border-b border-white/10 pb-4 mb-8 scrollbar-hide">
        <button
          onClick={() => setActiveTab('campaigns')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
            activeTab === 'campaigns' 
              ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]' 
              : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Heart size={16} /> 1. Campagnes Humanitaires
        </button>

        <button
          onClick={() => setActiveTab('launchpad')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
            activeTab === 'launchpad' 
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]' 
              : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Box size={16} /> 2. Launchpad 3D
        </button>

        <button
          onClick={() => setActiveTab('governance')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
            activeTab === 'governance' 
              ? 'bg-amber-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.4)]' 
              : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Scale size={16} /> 3. Vote & Gouvernance
        </button>
      </div>

      {/* TABS CONTENT */}
      <main className="max-w-7xl">
        {activeTab === 'campaigns' && <FhtCampaignsAdmin />}
        {activeTab === 'launchpad' && <FhtLaunchpadAdmin />}
        {activeTab === 'governance' && <FhtGovernanceAdmin />}

        {/* MANDATORY DIAGNOSTIC PROOF PANEL */}
        <ConnectionProofMatrix />
      </main>

    </div>
  );
}
