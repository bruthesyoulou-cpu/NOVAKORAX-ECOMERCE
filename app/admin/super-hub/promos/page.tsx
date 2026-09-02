'use client';

import React, { useState } from 'react';
import { Tag, Users, Gift } from 'lucide-react';
import PromoCodesAdmin from '@/components/admin/promos/PromoCodesAdmin';
import GroupBuysAdmin from '@/components/admin/promos/GroupBuysAdmin';
import GiveawaysAdmin from '@/components/admin/promos/GiveawaysAdmin';
import ConnectionProofMatrix from '@/components/admin/promos/ConnectionProofMatrix';

export default function PromosHubPage() {
  const [activeTab, setActiveTab] = useState<'promo_codes' | 'group_buys' | 'giveaways'>('promo_codes');

  return (
    <div className="min-h-screen bg-[#060D18] text-white p-4 md:p-8">
      
      {/* HEADER */}
      <header className="mb-8 border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight flex items-center gap-3 text-white">
            Campagnes & Promos
            <span className="text-xs px-3 py-1 rounded-full border border-white/20 bg-white/5 font-mono text-slate-300">MODULE 13</span>
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-bold tracking-wider">
            Super Hub Admin - Moteur de Croissance & Viralité
          </p>
        </div>
      </header>

      {/* TABS NAVIGATION */}
      <div className="flex overflow-x-auto gap-2 border-b border-white/10 pb-4 mb-8 scrollbar-hide">
        <button
          onClick={() => setActiveTab('promo_codes')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
            activeTab === 'promo_codes' 
              ? 'bg-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
              : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Tag size={16} /> 1. Codes Promo
        </button>

        <button
          onClick={() => setActiveTab('group_buys')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
            activeTab === 'group_buys' 
              ? 'bg-[#FF7A00] text-slate-950 shadow-[0_0_15px_rgba(255,122,0,0.4)]' 
              : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Users size={16} /> 2. Achats Groupés
        </button>

        <button
          onClick={() => setActiveTab('giveaways')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
            activeTab === 'giveaways' 
              ? 'bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]' 
              : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Gift size={16} /> 3. Tirages au Sort
        </button>
      </div>

      {/* TABS CONTENT */}
      <main className="max-w-7xl">
        {activeTab === 'promo_codes' && <PromoCodesAdmin />}
        {activeTab === 'group_buys' && <GroupBuysAdmin />}
        {activeTab === 'giveaways' && <GiveawaysAdmin />}

        {/* MANDATORY DIAGNOSTIC PROOF PANEL */}
        <ConnectionProofMatrix />
      </main>

    </div>
  );
}
