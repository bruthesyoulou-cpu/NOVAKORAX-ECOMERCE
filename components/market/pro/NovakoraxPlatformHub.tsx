'use client';

import { useState } from 'react';
import { Store, Truck, ShieldCheck, Crown } from 'lucide-react';
import VendorSubscriptionPrivileges from './VendorSubscriptionPrivileges';
import DeliveryHubContainer from '@/components/delivery/DeliveryHubContainer';
import { STORE_TIERS, StoreTier } from './storeTiersConfig';

type NovakoraxPlatformHubProps = {
  isDarkMode: boolean;
};

export default function NovakoraxPlatformHub({ isDarkMode }: NovakoraxPlatformHubProps) {
  const [activeModule, setActiveModule] = useState<'store_privileges' | 'delivery_app'>('store_privileges');
  const [currentVendorTier, setCurrentVendorTier] = useState<StoreTier>('business');
  const [isAdminBypass, setIsAdminBypass] = useState<boolean>(false);

  return (
    <div className={`w-full max-w-7xl mx-auto p-4 md:p-8 space-y-8 rounded-3xl ${
      isDarkMode ? 'bg-[#060D1A] text-white' : 'bg-slate-100 text-slate-950'
    }`}>
      
      {/* Barre de navigation principale du Hub */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-purple-600 text-slate-950 font-bold">
            <Crown size={22} />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider">Novakorax Master Hub</h2>
            <p className="text-[11px] text-slate-400">Administration, Abonnements & Logistique Livreurs</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveModule('store_privileges')}
            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
              activeModule === 'store_privileges' 
                ? 'bg-[#00E5FF] text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)]' 
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            <Store size={16} /> Formules & Boutiques
          </button>

          <button
            onClick={() => setActiveModule('delivery_app')}
            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
              activeModule === 'delivery_app' 
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.4)]' 
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            <Truck size={16} /> App Livreurs 🚚
          </button>
        </div>
      </div>

      {/* Affichage dynamique du module sélectionné */}
      {activeModule === 'store_privileges' && (
        <div className="space-y-6 animate-fadeIn">
          <VendorSubscriptionPrivileges
            {...({
              isDarkMode,
              isAdminBypass,
              currentVendorTier,
              onTierChange: (tier: any) => setCurrentVendorTier(tier),
              onToggleBypass: () => setIsAdminBypass(!isAdminBypass)
            } as any)}
          />
        </div>
      )}

      {activeModule === 'delivery_app' && (
        <div className="space-y-6 animate-fadeIn">
          <DeliveryHubContainer isDarkMode={isDarkMode} />
        </div>
      )}

    </div>
  );
}