'use client';

import { useState } from 'react';
import { Truck, ShieldCheck, Store, MapPin, Award } from 'lucide-react';
import DeliveryHubMobileView from './DeliveryHubMobileView';
import DeliveryMapTracker from './DeliveryMapTracker';
import DeliveryStatsPanel from './DeliveryStatsPanel';
import { DELIVERY_HUB_CONFIG, SYSTEM_COURIERS } from './deliveryHubConfig';

type DeliveryHubContainerProps = {
  isDarkMode: boolean;
};

type ViewMode = 'courier' | 'admin' | 'vendor';

export default function DeliveryHubContainer({ isDarkMode }: DeliveryHubContainerProps) {
  const [activeView, setActiveView] = useState<ViewMode>('courier');

  return (
    <div className={`w-full max-w-6xl mx-auto p-4 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A192F]/95 border-[#00E5FF]/30 text-white' : 'bg-slate-50 border-slate-300 text-slate-950'
    }`}>
      
      {/* En-tête Global du Hub de Livraison */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-purple-600 text-slate-950 font-bold shadow-lg">
            <Truck size={26} />
          </div>
          <div>
            <h2 className="text-xl font-black uppercase tracking-wider flex items-center gap-2">
              {DELIVERY_HUB_CONFIG.appName} <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30 font-mono">v{DELIVERY_HUB_CONFIG.version}</span>
            </h2>
            <p className="text-xs text-slate-400">Hub logistique intelligent connecté à la <span className="text-white font-bold">{DELIVERY_HUB_CONFIG.foundationPartner}</span></p>
          </div>
        </div>

        {/* Sélecteur de vue (Livreur / Admin / Boutique) */}
        <div className="flex items-center gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10 w-full md:w-auto">
          <button
            onClick={() => setActiveView('courier')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-1.5 ${
              activeView === 'courier' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Truck size={14} /> App Livreur
          </button>
          <button
            onClick={() => setActiveView('admin')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-1.5 ${
              activeView === 'admin' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'
            }`}
          >
            <ShieldCheck size={14} /> Panel Admin
          </button>
          <button
            onClick={() => setActiveView('vendor')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-1.5 ${
              activeView === 'vendor' ? 'bg-purple-500 text-white shadow-md' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Store size={14} /> Suivi Boutique
          </button>
        </div>
      </div>

      {/* Contenu dynamique selon la vue sélectionnée */}
      {activeView === 'courier' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DeliveryHubMobileView isDarkMode={isDarkMode} />
            <div className="space-y-6">
              <DeliveryMapTracker isDarkMode={isDarkMode} />
              <DeliveryStatsPanel isDarkMode={isDarkMode} />
            </div>
          </div>
        </div>
      )}

      {activeView === 'admin' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-6 rounded-3xl bg-black/40 border border-emerald-500/30 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-base font-black uppercase tracking-wider flex items-center gap-2 text-emerald-400">
                <ShieldCheck size={20} /> Supervision Globale & Livreurs Actifs
              </h3>
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
                {SYSTEM_COURIERS.length} Livreurs en service
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SYSTEM_COURIERS.map((courier) => (
                <div key={courier.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{courier.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">{courier.badge}</span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono">{courier.phone} • {courier.totalDeliveries} courses</p>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold">
                    Actif 🟢
                  </span>
                </div>
              ))}
            </div>

            <DeliveryMapTracker isDarkMode={isDarkMode} />
          </div>
        </div>
      )}

      {activeView === 'vendor' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-6 rounded-3xl bg-black/40 border border-purple-500/30 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-base font-black uppercase tracking-wider flex items-center gap-2 text-purple-300">
                <Store size={20} /> Suivi des Livraisons & Statistiques Boutique
              </h3>
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-purple-500/20 text-purple-300">
                Temps réel e-commerce
              </span>
            </div>

            <DeliveryStatsPanel isDarkMode={isDarkMode} />
          </div>
        </div>
      )}

    </div>
  );
}