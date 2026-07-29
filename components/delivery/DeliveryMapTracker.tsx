'use client';

import { useState } from 'react';
import { MapPin, Navigation, Radio, ShieldCheck } from 'lucide-react';

type DeliveryMapTrackerProps = {
  isDarkMode: boolean;
};

export default function DeliveryMapTracker({ isDarkMode }: DeliveryMapTrackerProps) {
  const [isTrackingActive, setIsTrackingActive] = useState(true);

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
            <Radio size={20} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Tracking GPS Live & Partenaires</h4>
            <p className="text-[11px] text-slate-400">Synchronisation instantanée avec le Panel Admin & la Boutique</p>
          </div>
        </div>

        <button
          onClick={() => setIsTrackingActive(!isTrackingActive)}
          className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
            isTrackingActive ? 'bg-emerald-500 text-slate-950 shadow-md' : 'bg-white/10 text-slate-400'
          }`}
        >
          {isTrackingActive ? 'GPS Actif 🟢' : 'GPS Statique 🔴'}
        </button>
      </div>

      <div className="h-48 rounded-2xl bg-black/60 border border-white/10 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent opacity-50"></div>
        
        <div className="text-center space-y-2 z-10 p-4">
          <Navigation className="mx-auto text-[#00E5FF] animate-bounce" size={32} />
          <p className="text-xs font-mono font-bold text-white">Signal GPS en direct transmis aux serveurs Novakorax</p>
          <p className="text-[10px] text-slate-400">Latitude : -4.2634 | Longitude : 15.2429 (Brazzaville Hub)</p>
        </div>
      </div>
    </div>
  );
}