'use client';

import React from 'react';
import { BrainCircuit, TrendingUp, AlertTriangle } from 'lucide-react';

export default function KathVendorAdvisor() {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 border-b border-purple-500/30 pb-4">
        <div className="p-2.5 rounded-xl border bg-purple-500/15 border-purple-500/30">
          <BrainCircuit size={24} className="text-purple-400" />
        </div>
        <div>
          <h2 className="text-lg font-black uppercase tracking-wider text-white">IA KATH — Conseil Vendeur</h2>
          <p className="text-xs text-slate-400 font-mono">Optimisation des fiches produits & prévention des ruptures.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CONSEIL OPTIMISATION */}
        <div className="p-6 rounded-2xl bg-black/20 border border-purple-500/20 flex flex-col gap-4">
           <div className="flex items-center gap-2">
              <TrendingUp size={20} className="text-purple-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Optimisation Ventes</h3>
           </div>
           <p className="text-sm text-slate-300 leading-relaxed">
              Vos T-Shirts "Oversize" ont un taux de conversion de 4.2% (au-dessus de la moyenne). KATH vous suggère d'ajouter des photos avec le mode 3D/AR activé pour ces modèles afin de viser les +15% de conversion.
           </p>
           <button className="mt-auto self-start px-4 py-2 rounded-xl bg-purple-500/20 text-purple-400 text-xs font-bold border border-purple-500/30 hover:bg-purple-500/40 transition">
              Activer l'essayage 3D ↗
           </button>
        </div>

        {/* ALERTE PRÉVENTIVE */}
        <div className="p-6 rounded-2xl bg-black/20 border border-amber-500/20 flex flex-col gap-4">
           <div className="flex items-center gap-2">
              <AlertTriangle size={20} className="text-amber-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Alerte Préventive KATH</h3>
           </div>
           <p className="text-sm text-slate-300 leading-relaxed">
              Basé sur la vélocité de vos ventes des 7 derniers jours, KATH anticipe une rupture de stock complète de vos "Hoodie Noir Cyber" (Taille L) d'ici 48 heures.
           </p>
           <button className="mt-auto self-start px-4 py-2 rounded-xl bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/30 hover:bg-amber-500/40 transition">
              Préparer un réassort ↗
           </button>
        </div>
      </div>
    </div>
  );
}
