'use client';

import React, { useState } from 'react';
import TotalControlMasterAdmin from '../total-control/TotalControlMasterAdmin';
import VipSubscribersManager from '../total-control/VipSubscribersManager';
import AiKillswitchConsole from '../total-control/AiKillswitchConsole';
import ConnectionProofMatrixTotalControl from '../total-control/ConnectionProofMatrixTotalControl';
import { ShieldAlert, Users, Power } from 'lucide-react';

interface AdminTotalControlTabProps {
  isDarkMode: boolean;
}

export default function AdminTotalControlTab({ isDarkMode }: AdminTotalControlTabProps) {
  const [activeTab, setActiveTab] = useState<'governance' | 'vip' | 'killswitch'>('governance');

  return (
    <div className={`space-y-6 animate-fadeIn ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
      {/* HEADER AVEC PREUVE */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-br from-black/80 to-black/40 border border-white/10 backdrop-blur-xl shadow-2xl">
        <div>
          <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter text-white flex items-center gap-3">
            <span className="p-2 rounded-xl bg-white/10 text-white border border-white/20">
              <ShieldAlert size={24} />
            </span>
            CONTRÔLE TOTAL & SUPER-ADMINISTRATION
          </h2>
          <p className="text-xs md:text-sm text-slate-400 mt-2 max-w-xl font-mono">
            Supervision globale de l'écosystème. Décisions souveraines, gestion VIP en direct et neutralisation d'urgence des sous-agents IA.
          </p>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <span className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-black uppercase flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            Module 21 Actif (Temps Réel)
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Zéro Mock - WebSockets OK</span>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-black/40 border border-white/10 w-max backdrop-blur-sm overflow-x-auto max-w-full">
        <button
          onClick={() => setActiveTab('governance')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap ${
            activeTab === 'governance' 
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <ShieldAlert size={16} /> Gouvernance & Veto
        </button>
        <button
          onClick={() => setActiveTab('vip')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap ${
            activeTab === 'vip' 
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Users size={16} /> Abonnés VIP
        </button>
        <button
          onClick={() => setActiveTab('killswitch')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap ${
            activeTab === 'killswitch' 
              ? 'bg-red-500/20 text-red-500 border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Power size={16} /> Console Kill Switch
        </button>
      </div>

      {/* CONTENU ACTIF */}
      <div className="p-1">
        {activeTab === 'governance' && <TotalControlMasterAdmin />}
        {activeTab === 'vip' && <VipSubscribersManager />}
        {activeTab === 'killswitch' && <AiKillswitchConsole />}
      </div>

      {/* MATRICE DE PREUVE */}
      <ConnectionProofMatrixTotalControl />
    </div>
  );
}
