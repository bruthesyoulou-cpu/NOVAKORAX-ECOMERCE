'use client';

import React from 'react';
import { Award, Star, Clock, CheckCircle2, TrendingUp, HeartHandshake } from 'lucide-react';

export default function DeliveryCourierStats() {
  return (
    <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-6 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-[#00E5FF]">
          <Award size={18} /> Statistiques & Badge Livreur Fiable
        </h3>
        <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
          Badge Pro ⭐
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Livraisons du jour</span>
          <div className="text-2xl font-black text-white flex items-center gap-2">
            <CheckCircle2 size={20} className="text-emerald-400" /> 18
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Temps moyen</span>
          <div className="text-2xl font-black text-white flex items-center gap-2">
            <Clock size={20} className="text-cyan-400" /> 14 min
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Satisfaction client</span>
          <div className="text-2xl font-black text-white flex items-center gap-2">
            <Star size={20} className="text-amber-400 fill-amber-400" /> 4.98
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Performance</span>
          <div className="text-2xl font-black text-white flex items-center gap-2">
            <TrendingUp size={20} className="text-emerald-400" /> +98%
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1 col-span-2 lg:col-span-1">
          <span className="text-xs text-slate-400">Redevances FHT</span>
          <div className="text-lg sm:text-xl font-black text-emerald-400 flex items-center gap-1.5">
            <HeartHandshake size={20} className="text-cyan-400" /> +28 500 FCFA
          </div>
        </div>
      </div>
    </div>
  );
}