'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Store, Package, Truck, CreditCard, Sparkles, ShieldCheck, 
  Award, QrCode, RefreshCw, BarChart3, Plus, ArrowUpRight, Download, CheckCircle2, Wallet, Layers
} from 'lucide-react';
import ProductInventoryManager from '@/components/vendor/ProductInventoryManager';
import VendorOrdersManager from '@/components/vendor/VendorOrdersManager';
import VendorWalletManager from '@/components/vendor/VendorWalletManager';
import ShopBusinessCard from '@/components/vendor/ShopBusinessCard';
import ShopProfileManager from '@/components/vendor/ShopProfileManager';
import { supabase } from '@/utils/supabaseClient';

type VendorControlCenterProps = {
  isDarkMode?: boolean;
  shopData?: any;
};

export default function VendorControlCenter({
  isDarkMode = true,
  shopData,
}: VendorControlCenterProps) {
  const [activeTab, setActiveTab] = useState<'catalog' | 'orders' | 'branding' | 'finances' | 'privileges'>('catalog');
  const [showBusinessCardModal, setShowBusinessCardModal] = useState(false);
  const [shopInfo, setShopInfo] = useState<any>(shopData || null);

  useEffect(() => {
    if (!shopInfo) {
      fetchCurrentShop();
    }
  }, []);

  const fetchCurrentShop = async () => {
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || undefined;

      if (userId) {
        const { data: dbShops } = await supabase
          .from('shops')
          .select('*')
          .or(`user_id.eq.${userId},owner_id.eq.${userId}`)
          .limit(1);

        if (dbShops && dbShops.length > 0) {
          setShopInfo(dbShops[0]);
          return;
        }
      }

      // Fallback local
      if (typeof window !== 'undefined') {
        const activeShopId = localStorage.getItem('novakorax_active_vendor_shop_id');
        if (activeShopId) {
          const s = localStorage.getItem(`novakorax_shop_${activeShopId}`);
          if (s) setShopInfo(JSON.parse(s));
        }
      }
    } catch (_) {}
  };

  const planName = shopInfo?.subscription_plan || 'pro';
  const shopTitle = shopInfo?.shop_name || shopInfo?.name || 'Ma Boutique Novakorax';

  return (
    <div className="space-y-8 w-full animate-fadeIn text-left">
      
      {/* BANNIÈRE HAUT STANDING D'EN-TÊTE MARCHAND */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl relative overflow-hidden ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-xl'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          
          <div className="flex items-center gap-4">
            <img 
              src={shopInfo?.logo_url || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400'} 
              alt="Logo" 
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)] shrink-0" 
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black uppercase tracking-wider">{shopTitle}</h2>
                <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                  Actif • Certifié ✓
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                {shopInfo?.description || 'Centre de Contrôle Opérationnel Marchand. Gestion du catalogue, des stocks, des expéditions et du portefeuille.'}
              </p>
            </div>
          </div>

          {/* BADGE D'ABONNEMENT ET ACTIONS ET OUTILS DE MARQUE */}
          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1.5 rounded-2xl text-xs font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/40 uppercase shadow-md flex items-center gap-1.5">
              <Award size={14} /> Formule {planName}
            </span>

            <button
              onClick={() => setShowBusinessCardModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/20 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-bold hover:bg-[#00E5FF]/30 transition-all cursor-pointer flex items-center gap-2 shadow-lg"
            >
              <QrCode size={16} />
              <span>Carte de Visite HD</span>
            </button>
          </div>

        </div>
      </div>

      {/* BARRE DES 5 ONGLET D'EXPLOITATION MARCHANDE */}
      <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-black/30 border border-white/10 backdrop-blur-xl">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'catalog'
              ? 'bg-[#00E5FF] text-slate-950 font-black shadow-lg shadow-[#00E5FF]/20'
              : 'text-slate-300 hover:bg-white/10'
          }`}
        >
          <Package size={16} /> 1. Atelier Catalogue & Stocks
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'bg-[#FF7A00] text-slate-950 font-black shadow-lg shadow-[#FF7A00]/20'
              : 'text-slate-300 hover:bg-white/10'
          }`}
        >
          <Truck size={16} /> 2. Suivi Commandes & Expéditions
        </button>

        <button
          onClick={() => setActiveTab('branding')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'branding'
              ? 'bg-purple-500 text-white font-black shadow-lg shadow-purple-500/20'
              : 'text-slate-300 hover:bg-white/10'
          }`}
        >
          <Store size={16} /> 3. Profil & Identité Boutique
        </button>

        <button
          onClick={() => setActiveTab('finances')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'finances'
              ? 'bg-emerald-400 text-slate-950 font-black shadow-lg shadow-emerald-400/20'
              : 'text-slate-300 hover:bg-white/10'
          }`}
        >
          <Wallet size={16} /> 4. Portefeuille & Retraits
        </button>

        <button
          onClick={() => setActiveTab('privileges')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'privileges'
              ? 'bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-400/20'
              : 'text-slate-300 hover:bg-white/10'
          }`}
        >
          <Award size={16} /> 5. Mes Privilèges Actifs
        </button>
      </div>

      {/* VUES DYNAMIQUES DU CENTRE DE CONTRÔLE */}
      <div className="w-full">
        {activeTab === 'catalog' && (
          <ProductInventoryManager shopId={shopInfo?.id || 'shop-demo'} />
        )}

        {activeTab === 'orders' && (
          <VendorOrdersManager shopId={shopInfo?.id || 'shop-demo'} />
        )}

        {activeTab === 'branding' && (
          <ShopProfileManager isDarkMode={isDarkMode} />
        )}

        {activeTab === 'finances' && (
          <VendorWalletManager shopId={shopInfo?.id || 'shop-demo'} />
        )}

        {activeTab === 'privileges' && (
          <div className="p-8 rounded-3xl bg-[#0E244E]/90 border border-amber-500/30 space-y-6 text-left shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Award size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase text-white">Privilèges & Quotas Formule {planName}</h3>
                  <p className="text-xs text-slate-400 font-mono">Engagement solidaire permanent avec la Fondation FHT</p>
                </div>
              </div>
              <span className="px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                Abonnement Actif ✓
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Quota Catalogue</span>
                <p className="text-sm font-black text-[#00E5FF]">Articles & Variants Illimités</p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Fonctionnalités Activées</span>
                <p className="text-sm font-black text-emerald-400">Puces NFC & Cabine 3D/AR</p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Versement Fondation FHT</span>
                <p className="text-sm font-black text-amber-400">Reversé à chaque transaction</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL CARTE DE VISITE DIGITALE HD */}
      {showBusinessCardModal && (
        <ShopBusinessCard
          shopName={shopTitle}
          shopId={shopInfo?.id || 'shop-demo'}
          onClose={() => setShowBusinessCardModal(false)}
        />
      )}

    </div>
  );
}
