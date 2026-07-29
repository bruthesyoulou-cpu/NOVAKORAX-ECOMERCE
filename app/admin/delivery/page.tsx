'use client';

import { useState, useEffect } from 'react';
import { ShieldCheck, Truck, Store, BarChart3, Bot, Receipt, RefreshCw } from 'lucide-react';
import { 
  DeliveryMapTracker, 
  DeliveryStatsPanel, 
  FoundationDonationTracker, 
  DeliveryBillingReport, 
  DeliveryAIPreferences,
  SYSTEM_COURIERS 
} from '@/components/delivery';

export default function AdminDeliveryDashboard() {
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'billing' | 'ai'>('overview');

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <main className="min-h-screen bg-[#060D1A] text-white p-6 flex items-center justify-center">
        <div className="text-xs font-mono text-emerald-400 animate-pulse uppercase tracking-wider">
          Chargement du Panel Admin Novakorax...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#060D1A] text-white p-4 md:p-8 space-y-8">
      
      {/* En-tête du Panel Admin */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-3xl bg-black/40 border border-emerald-500/30 backdrop-blur-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold shadow-lg">
            <ShieldCheck size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black uppercase tracking-wider text-white">Supervision Admin • Novakorax Delivery</h1>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono font-bold">
                Live 🟢
              </span>
            </div>
            <p className="text-xs text-slate-400">Contrôle global des livreurs, des tournées et des flux solidaires FHT</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'overview' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <BarChart3 size={15} /> Vue Globale
          </button>
          <button
            onClick={() => setActiveTab('billing')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'billing' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Receipt size={15} /> Facturation
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'ai' ? 'bg-purple-500 text-white shadow-md' : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Bot size={15} /> IA Master
          </button>
        </div>
      </div>

      {/* Contenu selon l'onglet admin actif */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Liste des livreurs sous contrôle admin */}
          <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-cyan-400">
                <Truck size={18} /> Livreurs Actifs sur le Terrain ({SYSTEM_COURIERS.length})
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">Actualisation automatique</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SYSTEM_COURIERS.map((courier) => (
                <div key={courier.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{courier.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">{courier.badge}</span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono">{courier.phone} • Note : {courier.rating} ⭐</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold">
                      Actif 🟢
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Statistiques, Cartographie GPS & Impact Solidaire FHT */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DeliveryStatsPanel isDarkMode={true} />
            <DeliveryMapTracker isDarkMode={true} />
          </div>

          <FoundationDonationTracker isDarkMode={true} />
        </div>
      )}

      {activeTab === 'billing' && (
        <div className="space-y-6 animate-fadeIn">
          <DeliveryBillingReport isDarkMode={true} />
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="space-y-6 animate-fadeIn">
          <DeliveryAIPreferences isDarkMode={true} />
        </div>
      )}

    </main>
  );
}