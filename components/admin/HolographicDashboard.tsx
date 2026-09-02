'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Layers, ShieldCheck, Flame, Zap, CheckCircle2 } from "lucide-react";

type HolographicDashboardProps = {
  isDarkMode: boolean;
};

export default function HolographicDashboard({ isDarkMode }: HolographicDashboardProps) {
  const [moodMode, setMoodMode] = useState<'standard' | 'alert' | 'festival'>('standard');
  const [translucencyLevel, setTranslucencyLevel] = useState<number>(85);

  const handleMoodChange = (mode: 'standard' | 'alert' | 'festival', name: string) => {
    setMoodMode(mode);
    toast.success(`Mode Holographique basculé : ${name}`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl animate-fadeIn shadow-2xl space-y-8 transition-all duration-500 ${
      moodMode === 'alert' 
        ? 'bg-rose-950/40 border-rose-500/50 text-white shadow-[0_0_50px_rgba(244,63,94,0.3)]' 
        : moodMode === 'festival'
        ? 'bg-gradient-to-tr from-[#0A1F44]/90 via-[#FF7A00]/30 to-[#00E5FF]/40 border-[#FF7A00]/60 text-white shadow-[0_0_50px_rgba(255,122,0,0.4)]'
        : isDarkMode ? 'bg-[#0A1F44]/70 border-[#00E5FF]/40 text-white shadow-black/80' : 'bg-white/80 border-[#FF7A00]/40 text-slate-900 shadow-slate-300'
    }`} style={{ backdropFilter: `blur(${translucencyLevel / 5}px)` }}>
      
      {/* En-tête du module */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-orange-900/50 pb-6">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
            <Layers size={20} className="text-[#00E5FF]" /> MODE HOLOGRAPHIQUE & ADAPTIVE MOOD ✨
          </h2>
          <p className="text-xs text-slate-300 mt-1">Interface 3D translucide et réactive selon l'activité et l'état du système Novakorax.</p>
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

        <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
          moodMode === 'alert' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse' :
          moodMode === 'festival' ? 'bg-[#FF7A00]/20 text-[#FF7A00] border-[#FF7A00]/40 animate-pulse' :
          'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/40'
        }`}>
          Mood Actif : {moodMode.toUpperCase()}
        </span>
      </div>

      {/* Sélecteur d'humeur système */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
          <Sparkles size={16} className="text-[#00E5FF]" /> Sélection de l'Ambiance Visuelle (Adaptive Mood)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <button
            onClick={() => handleMoodChange('standard', 'Standard Neutre (Cyan / Bleu Nuit)')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              moodMode === 'standard'
                ? 'bg-[#00E5FF]/20 border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.3)]'
                : 'bg-black/30 border-white/10 text-slate-300 hover:border-white/30'
            }`}
          >
            <div className="flex items-center gap-2 mb-2 text-[#00E5FF]">
              <ShieldCheck size={18} />
              <h4 className="text-xs font-bold uppercase">Standard Pro</h4>
            </div>
            <p className="text-[11px] text-slate-300">Teintes bleu nuit et cyan pour une productivité maximale.</p>
          </button>

          <button
            onClick={() => handleMoodChange('festival', 'Mode Festival / Événement FHT (Orange & Or)')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              moodMode === 'festival'
                ? 'bg-[#FF7A00]/20 border-[#FF7A00] shadow-[0_0_20px_rgba(255,122,0,0.3)]'
                : 'bg-black/30 border-white/10 text-slate-300 hover:border-white/30'
            }`}
          >
            <div className="flex items-center gap-2 mb-2 text-[#FF7A00]">
              <Flame size={18} />
              <h4 className="text-xs font-bold uppercase">Festival / FHT</h4>
            </div>
            <p className="text-[11px] text-slate-300">Ambiance chaleureuse orange et textile animé pour les campagnes.</p>
          </button>

          <button
            onClick={() => handleMoodChange('alert', 'Alerte Haute Sécurité (Rouge Dynamique)')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              moodMode === 'alert'
                ? 'bg-rose-500/20 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                : 'bg-black/30 border-white/10 text-slate-300 hover:border-white/30'
            }`}
          >
            <div className="flex items-center gap-2 mb-2 text-rose-400">
              <Zap size={18} />
              <h4 className="text-xs font-bold uppercase">Alerte Critique</h4>
            </div>
            <p className="text-[11px] text-slate-300">Bascule automatique en cas de détection d'anomalie ou d'attaque.</p>
          </button>

        </div>
      </div>

      {/* Réglage de la Translucidité 3D */}
      <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">Niveau de Translucidité Holographique</span>
          <span className="text-xs font-mono text-[#00E5FF] font-bold">{translucencyLevel}%</span>
        </div>
        <input
          type="range"
          min="50"
          max="100"
          value={translucencyLevel}
          onChange={(e) => setTranslucencyLevel(Number(e.target.value))}
          className="w-full accent-[#00E5FF] cursor-pointer"
        />
        <p className="text-[10px] text-slate-400 italic">
          Ajuste l'effet de flou (backdrop-blur) et la transparence de la couche 3D de ton dashboard admin.
        </p>
      </div>

    </div>
  );
}