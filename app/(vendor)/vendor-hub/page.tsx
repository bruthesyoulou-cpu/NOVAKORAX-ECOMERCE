'use client';

import React, { useState } from 'react';
import VendorOverviewTab from '@/components/vendor/VendorOverviewTab';
import ProductInventoryManager from '@/components/vendor/ProductInventoryManager';
import VendorOrdersManager from '@/components/vendor/VendorOrdersManager';
import VendorWalletManager from '@/components/vendor/VendorWalletManager';
import KathVendorAdvisor from '@/components/vendor/KathVendorAdvisor';
import { LayoutDashboard, PackageSearch, ShoppingCart, Wallet, BrainCircuit } from 'lucide-react';

// ID de démo, en prod récupéré via supabase.auth.getUser()
const DEMO_SHOP_ID = '99999999-9999-9999-9999-999999999991';

export default function VendorHubPage() {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
    { id: 'inventory', label: "Produits & Stocks", icon: PackageSearch },
    { id: 'orders', label: "Commandes", icon: ShoppingCart },
    { id: 'wallet', label: "Revenus", icon: Wallet },
    { id: 'kath', label: "IA KATH", icon: BrainCircuit },
  ];

  return (
    <div className="min-h-screen bg-[#060D18] text-white p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight flex items-center gap-3">
          Cockpit du Marchand 
          <span className="text-xs px-3 py-1 rounded-full border border-white/20 bg-white/5 font-mono">MODULE 11</span>
        </h1>
        <p className="text-sm text-slate-400 mt-2">Gestion en direct de votre boutique Novakorax.</p>
      </header>

      {/* NAV TABS */}
      <div className="flex overflow-x-auto gap-2 border-b border-white/10 pb-4 mb-8 scrollbar-hide">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                isActive ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={16} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* CONTENT PANELS (sans rechargement) */}
      <main>
        {activeTab === 'overview' && <VendorOverviewTab shopId={DEMO_SHOP_ID} />}
        {activeTab === 'inventory' && <ProductInventoryManager shopId={DEMO_SHOP_ID} />}
        {activeTab === 'orders' && <VendorOrdersManager shopId={DEMO_SHOP_ID} />}
        {activeTab === 'wallet' && <VendorWalletManager shopId={DEMO_SHOP_ID} />}
        {activeTab === 'kath' && <KathVendorAdvisor />}
      </main>
    </div>
  );
}
