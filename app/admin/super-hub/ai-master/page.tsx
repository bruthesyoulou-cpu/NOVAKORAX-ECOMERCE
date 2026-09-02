'use client';

import React, { useState } from 'react';
import { Sparkles, Bot, Layers, UserPlus, Key, FileText } from 'lucide-react';
import AdminDirectivesControl from '@/components/admin/ai-master/AdminDirectivesControl';
import OrchestrationTab from '@/components/admin/ai-master/OrchestrationTab';
import NewSubAgentTab from '@/components/admin/ai-master/NewSubAgentTab';
import ApiVaultTab from '@/components/admin/ai-master/ApiVaultTab';
import AiJournalTab from '@/components/admin/ai-master/AiJournalTab';

export default function AiMasterPage() {
  const [activeTab, setActiveTab] = useState<'control' | 'orchestration' | 'add_agent' | 'vault' | 'journal'>('control');

  const tabs = [
    { id: 'control', label: 'Contrôle & Directives', icon: Bot },
    { id: 'orchestration', label: 'Orchestration', icon: Layers },
    { id: 'add_agent', label: 'Nouveau Sous-Agent', icon: UserPlus },
    { id: 'vault', label: 'API Vault', icon: Key },
    { id: 'journal', label: 'Journal IA', icon: FileText }
  ];

  return (
    <div className="min-h-screen bg-[#060D18] text-white p-4 md:p-8">
      
      {/* HEADER WITH SYNC BADGE */}
      <header className="mb-8 border-b border-white/10 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight flex items-center gap-3 text-[#00E5FF]">
              Panel IA Master 
              <span className="text-xs px-3 py-1 rounded-full border border-white/20 bg-white/5 font-mono text-white">MODULE 12</span>
            </h1>
            <p className="text-sm text-slate-400 mt-2 font-black tracking-wider flex items-center gap-2">
              <Sparkles size={16} className="text-[#FF7A00]" /> HEAVEN TERRENCE
            </p>
          </div>
          
          <div className="flex items-center">
            <span className="px-3 py-1.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-2 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              ((o)) Base de données synchronisée
            </span>
          </div>
        </div>
      </header>

      {/* TABS NAVIGATION */}
      <div className="flex overflow-x-auto gap-2 border-b border-white/10 pb-4 mb-8 scrollbar-hide">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                isActive 
                  ? 'bg-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={16} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* TABS CONTENT */}
      <main className="max-w-6xl">
        {activeTab === 'control' && <AdminDirectivesControl />}
        {activeTab === 'orchestration' && <OrchestrationTab />}
        {activeTab === 'add_agent' && <NewSubAgentTab />}
        {activeTab === 'vault' && <ApiVaultTab />}
        {activeTab === 'journal' && <AiJournalTab />}
      </main>

    </div>
  );
}
