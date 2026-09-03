'use client';

import React from 'react';
import { Box, Download, CheckCircle, ExternalLink, Activity } from 'lucide-react';

export default function Solidarity3DLaunchpad({ isDarkMode, data }: { isDarkMode: boolean, data?: any }) {
  return (
    <div className={`p-6 rounded-3xl border shadow-2xl space-y-6 ${isDarkMode ? 'bg-[#0E244E]/60 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30'}`}>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#00E5FF]">
            <Box size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Launchpad 3D Solidaire</h3>
            <p className="text-xs text-slate-400">Modèles WebXR des infrastructures (Centres, Puits, Écoles)</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold flex items-center gap-1.5 uppercase">
          <Activity size={12} className="animate-pulse" /> Live
        </div>
      </div>

      {/* Viewer 3D Simulé */}
      <div className="w-full h-80 rounded-2xl bg-black/40 border border-white/10 relative overflow-hidden flex flex-col items-center justify-center cursor-move group">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#00E5FF]/5" />
        <div className="z-10 flex flex-col items-center text-center space-y-4">
          <Box size={48} className="text-[#00E5FF] opacity-50 group-hover:opacity-100 transition-opacity" />
          <div>
            <p className="text-sm font-bold text-white uppercase tracking-wider">Centre d'Apprentissage - Mbour</p>
            <p className="text-[10px] text-slate-400 font-mono">Modèle interactif .GLB chargé</p>
          </div>
          <button className="px-4 py-2 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40 text-xs font-bold hover:bg-[#00E5FF]/30 transition-all flex items-center gap-2">
            <ExternalLink size={14} /> Activer WebXR
          </button>
        </div>
      </div>

      {/* Paliers de financement */}
      <div className="space-y-3">
        <div className="flex justify-between text-xs font-black uppercase">
          <span className="text-slate-400">Palier 1 : Fondations</span>
          <span className="text-[#FF7A00]">100% Atteint</span>
        </div>
        <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden border border-white/10">
          <div className="h-full bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] w-full" />
        </div>
        <div className="flex justify-between text-[10px] font-mono text-slate-500">
          <span>2 500 000 FCFA</span>
          <span className="text-emerald-400"><CheckCircle size={10} className="inline mr-1" />Terminé</span>
        </div>
      </div>

      <div className="flex justify-end">
         <button className="px-4 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white hover:bg-white/10 flex items-center gap-2 transition-all">
            <Download size={14} /> Télécharger le Rapport FHT (.pdf)
         </button>
      </div>

    </div>
  );
}
