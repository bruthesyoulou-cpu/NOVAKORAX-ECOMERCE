'use client';

import { Map, Motorbike, MapPin } from 'lucide-react';

export default function CouriersFleetView() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#030B1C] p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider text-amber-500 flex items-center gap-2">
            <Motorbike size={24} /> Flotte Livreurs & Radar GPS
          </h2>
          <p className="text-xs text-slate-400 mt-1">Supervision globale des coursiers connectés sur le réseau Novakorax.</p>
        </div>
        <div className="flex gap-2">
          <div className="px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-bold">
            🟢 42 En course
          </div>
          <div className="px-3 py-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-bold">
            🟡 14 En attente
          </div>
        </div>
      </div>

      {/* Global SVG Radar Map */}
      <div className="flex-1 rounded-2xl border border-white/10 bg-black/40 relative overflow-hidden flex items-center justify-center group">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,122,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,122,0,0.1)_1px,transparent_1px)] bg-[size:40px_40px]" />
        
        {/* Radar Ping */}
        <div className="absolute w-full h-full flex items-center justify-center">
           <div className="w-[800px] h-[800px] border border-amber-500/10 rounded-full absolute animate-[ping_4s_infinite]" />
           <div className="w-[600px] h-[600px] border border-amber-500/20 rounded-full absolute animate-[ping_3s_infinite]" />
           <div className="w-[400px] h-[400px] border border-amber-500/30 rounded-full absolute" />
        </div>

        {/* Courier Dots */}
        <div className="absolute top-[30%] left-[40%] flex flex-col items-center">
          <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_15px_#10B981]" />
          <span className="text-[10px] text-white font-bold bg-black/50 px-1 mt-1 rounded">CR-012</span>
        </div>
        <div className="absolute top-[60%] left-[65%] flex flex-col items-center">
          <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_15px_#10B981]" />
          <span className="text-[10px] text-white font-bold bg-black/50 px-1 mt-1 rounded">CR-044</span>
        </div>
        <div className="absolute top-[45%] left-[50%] flex flex-col items-center">
          <div className="w-3 h-3 bg-amber-500 rounded-full shadow-[0_0_15px_#F59E0B]" />
          <span className="text-[10px] text-white font-bold bg-black/50 px-1 mt-1 rounded">CR-089</span>
        </div>

        <div className="z-10 text-center space-y-4 bg-black/60 p-6 rounded-2xl backdrop-blur-md border border-white/10">
          <Map size={48} className="text-amber-500 mx-auto opacity-50" />
          <p className="text-sm font-bold text-white uppercase tracking-wider">Centre de contrôle de la flotte</p>
          <p className="text-xs text-slate-400">La cartographie temps réel complète nécessite l'activation du module Maps L3.</p>
        </div>
      </div>
    </div>
  );
}
