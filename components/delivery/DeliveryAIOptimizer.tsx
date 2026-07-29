'use client';

import React, { useState } from 'react';
import { Bot, Sparkles, Navigation, ArrowRight } from 'lucide-react';

export default function DeliveryAIOptimizer() {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimized, setOptimized] = useState(false);

  const handleOptimize = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      setIsOptimizing(false);
      setOptimized(true);
    }, 1000);
  };

  return (
    <div className="p-6 rounded-3xl bg-black/40 border border-purple-500/30 space-y-4 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Bot size={18} />
          </div>
          <h3 className="text-sm font-black uppercase tracking-wider text-purple-300">Optimisation de Tournée par IA Master</h3>
        </div>
        <button
          onClick={handleOptimize}
          disabled={isOptimizing}
          className="px-4 py-2 rounded-xl bg-purple-500 text-white text-xs font-black uppercase tracking-wider shadow-[0_0_15px_rgba(168,85,247,0.4)] hover:bg-purple-600 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Sparkles size={14} /> {isOptimizing ? 'Calcul en cours...' : 'Optimiser le trajet'}
        </button>
      </div>

      <p className="text-xs text-slate-400">
        L'IA analyse le trafic en temps réel, la proximité des clients et l'urgence des micro-dons FHT pour ordonner la tournée parfaite.
      </p>

      {optimized && (
        <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 space-y-2 animate-fadeIn">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
            <Navigation size={14} /> Ordre de tournée optimisé :
          </div>
          <div className="text-xs font-mono text-slate-300 space-y-1">
            <p>1. Boutique Novakorax Officielle → 2. Quartier Résidentiel (Client #402) → 3. Dépôt Fondation FHT</p>
          </div>
        </div>
      )}
    </div>
  );
}