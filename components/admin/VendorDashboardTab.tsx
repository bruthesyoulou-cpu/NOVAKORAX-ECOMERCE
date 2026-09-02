'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, TrendingUp, DollarSign, FileText, Sparkles, CheckCircle2, RotateCcw, Package, AlertTriangle } from 'lucide-react';

import VendorOverviewTab from '@/components/vendor/VendorOverviewTab';
import ProductInventoryManager from '@/components/vendor/ProductInventoryManager';
import VendorOrdersManager from '@/components/vendor/VendorOrdersManager';
import VendorWalletManager from '@/components/vendor/VendorWalletManager';
import KathVendorAdvisor from '@/components/vendor/KathVendorAdvisor';

type VendorDashboardTabProps = {
  isDarkMode: boolean;
};

// ID de démo pour la vue admin du hub vendeur
const DEMO_SHOP_ID = '99999999-9999-9999-9999-999999999991';

export default function VendorDashboardTab({ isDarkMode }: VendorDashboardTabProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'stats'>('overview');
  const [isRevoked, setIsRevoked] = useState(false);

  // Action de Rollback Admin : Révoquer un vendeur validé
  const handleAdminRollbackVendor = () => {
    setIsRevoked(true);
    toast.error("Rollback Admin exécuté : Le statut vendeur a été révoqué. Accès au Hub Vendeur suspendu.");
  };

  const handleReactivateVendor = () => {
    setIsRevoked(false);
    toast.success("Compte vendeur réactivé avec succès.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-2xl transition-all duration-300 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
    }`}>
      
      {/* En-tête Tableau de Bord Vendeur */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)]">
            <Store size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
              Dashboard Vendeur – Novakorax Hub
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Gestion des produits, commandes, revenus et performances supervisées par l'IA KATH.</p>
            <div className="mt-2 flex items-center">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ((o)) Base de données synchronisée
              </span>
            </div>
          </div>
        </div>

        {/* Bouton de Rollback Admin */}
        <div>
          {isRevoked ? (
            <button
              onClick={handleReactivateVendor}
              className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold hover:bg-emerald-500/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 size={14} /> Réactiver le Vendeur
            </button>
          ) : (
            <button
              onClick={handleAdminRollbackVendor}
              className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-bold hover:bg-red-500/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw size={14} /> [Admin] Rollback Vendeur
            </button>
          )}
        </div>
      </div>

      {isRevoked ? (
        <div className="p-6 rounded-2xl border border-red-500/30 bg-red-950/20 space-y-3 text-center">
          <AlertTriangle size={32} className="text-red-400 mx-auto" />
          <h4 className="text-base font-bold text-white">Accès Vendeur Suspendu (Rollback Actif)</h4>
          <p className="text-xs text-slate-300">Ce compte vendeur a été révoqué par l'administration. Les flux et les cards associées sont verrouillés.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Navigation interne */}
          <div className="flex gap-2 border-b border-white/10 pb-3 flex-wrap">
            {[
              { id: 'overview', label: 'Vue d’ensemble', icon: TrendingUp },
              { id: 'products', label: 'Produits', icon: Package },
              { id: 'orders', label: 'Commandes', icon: FileText },
              { id: 'stats', label: 'Revenus & IA KATH', icon: DollarSign },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_10px_rgba(0,229,255,0.4)]'
                      : 'bg-white/5 hover:bg-white/10 text-slate-400'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Contenu des onglets - Integration de nos vrais modules */}
          {activeTab === 'overview' && (
            <div className="animate-fadeIn">
              <VendorOverviewTab shopId={DEMO_SHOP_ID} />
            </div>
          )}

          {activeTab === 'products' && (
            <div className="animate-fadeIn">
              <ProductInventoryManager shopId={DEMO_SHOP_ID} />
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="animate-fadeIn">
              <VendorOrdersManager shopId={DEMO_SHOP_ID} />
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="space-y-6 animate-fadeIn">
              <VendorWalletManager shopId={DEMO_SHOP_ID} />
              <div className="mt-8 border-t border-white/10 pt-8">
                <KathVendorAdvisor />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}