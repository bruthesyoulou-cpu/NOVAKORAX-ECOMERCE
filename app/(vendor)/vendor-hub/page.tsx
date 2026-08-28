'use client';

import React, { useState, useEffect } from 'react';
import { 
  Store, Package, Truck, CreditCard, Sparkles, ShieldCheck, 
  ArrowLeft, RefreshCw, BarChart2, Award, Lock, Clock
} from 'lucide-react';
import SubscriptionTierCards from '@/components/vendor/SubscriptionTierCards';
import ShopSubscriptionCard from '@/components/vendor/ShopSubscriptionCard';
import ProductInventoryManager from '@/components/vendor/ProductInventoryManager';
import VendorOrdersManager from '@/components/vendor/VendorOrdersManager';
import VendorWalletManager from '@/components/vendor/VendorWalletManager';
import ProfileRoleSwitcher from '@/components/navigation/ProfileRoleSwitcher';
import { supabase } from '@/utils/supabaseClient';

export default function VendorHubPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'catalog' | 'orders' | 'finances'>('profile');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [shopStatus, setShopStatus] = useState<'none' | 'pending' | 'active' | 'rejected'>('none');
  const [shopName, setShopName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShopStatus();

    const handleShopCreated = () => {
      fetchShopStatus();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('novakorax_shop_created', handleShopCreated);
      window.addEventListener('storage', handleShopCreated);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('novakorax_shop_created', handleShopCreated);
        window.removeEventListener('storage', handleShopCreated);
      }
    };
  }, []);

  const fetchShopStatus = async () => {
    setLoading(true);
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
          const s = dbShops[0];
          setShopName(s.name || s.shop_name || 'Ma Boutique');
          if (s.status === 'active' || s.status === 'approved') {
            setShopStatus('active');
          } else if (s.status === 'pending' || s.status === 'pending_approval') {
            setShopStatus('pending');
          } else {
            setShopStatus('rejected');
          }
          setLoading(false);
          return;
        }
      }

      // Secours LocalStorage
      if (typeof window !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('novakorax_shop_')) {
            try {
              const s = JSON.parse(localStorage.getItem(key) || '{}');
              if (s.id) {
                setShopName(s.name || s.shop_name || 'Ma Boutique');
                if (s.status === 'active' || s.status === 'approved') {
                  setShopStatus('active');
                } else {
                  setShopStatus('pending');
                }
                setLoading(false);
                return;
              }
            } catch (_) {}
          }
        }
      }

      setShopStatus('none');
    } catch (_) {
      setShopStatus('none');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A1F44] text-white flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="animate-spin text-[#00E5FF]" size={36} />
        <p className="text-xs font-mono">Chargement de l&apos;Atelier Vendeur Pro...</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDarkMode ? 'bg-[#0A1F44] text-white' : 'bg-slate-50 text-slate-950'
    }`}>
      {/* Barre d'En-Tête Souveraine du Hub Marchand */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0A1F44]/90 border-b border-[#00E5FF]/20 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-md">
              <Store size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black uppercase tracking-wider bg-gradient-to-r from-[#00E5FF] via-white to-[#FF7A00] bg-clip-text text-transparent">
                ESPACE MARCHAND • HUB VENDEUR PRO
              </h1>
              <p className="text-[10px] text-slate-400 font-mono">Atelier Opérationnel, Cabine 3D/AR, Puces NFC & Expéditions</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Switcher Discret et Rapide Profil Client ↔ Profil Vendeur */}
            <ProfileRoleSwitcher activeRole="vendeur" isDarkMode={isDarkMode} />

            {/* Navigation des Onglets du Hub Marchand si Actif */}
            {shopStatus === 'active' && (
              <div className="flex items-center gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'profile'
                      ? 'bg-[#00E5FF] text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Store size={14} /> Boutique
                </button>

                <button
                  onClick={() => setActiveTab('catalog')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'catalog'
                      ? 'bg-[#00E5FF] text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Package size={14} /> Catalogue
                </button>

                <button
                  onClick={() => setActiveTab('orders')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'orders'
                      ? 'bg-[#FF7A00] text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Truck size={14} /> Commandes
                </button>

                <button
                  onClick={() => setActiveTab('finances')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'finances'
                      ? 'bg-emerald-400 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <CreditCard size={14} /> Finances
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Rendu Dynamique selon le Statut d'Admission NIVEAU 1 vs NIVEAU 2 */}
      <main className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        {shopStatus === 'none' ? (
          /* NIVEAU 1 : Inscription & Souscription Formule */
          <SubscriptionTierCards isDarkMode={isDarkMode} onSubmitted={fetchShopStatus} />
        ) : shopStatus === 'pending' ? (
          /* NIVEAU 1 EN ATTENTE : Ecran Rassurant SAS Admin */
          <div className="p-8 rounded-3xl bg-[#0E244E]/90 border border-amber-500/30 text-center space-y-6 max-w-xl mx-auto shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/40 animate-pulse">
              <Lock size={32} />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                🔒 Niveau 2 Verrouillé • Validation SAS Admin En Cours
              </span>
              <h3 className="text-xl font-black uppercase tracking-wider text-amber-300">
                Dossier &quot;{shopName}&quot; sous examen
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Votre dossier d&apos;inscription marchand et vos justificatifs KYC sont actuellement examinés par l&apos;IA Master et le Super Admin dans le Super Hub.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 text-xs font-mono space-y-1 text-left">
              <div className="flex justify-between text-slate-400">
                <span>Boutique :</span> <strong className="text-white">{shopName}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>SAS Admin :</span> <span className="text-amber-400 font-bold">Inspection En Cours (24-48h)</span>
              </div>
            </div>

            <button 
              onClick={fetchShopStatus}
              className="px-5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <RefreshCw size={14} /> Vérifier la validation en direct
            </button>
          </div>
        ) : (
          /* NIVEAU 2 : Atelier Opérationnel Marchand Débloqué */
          <div className="space-y-8 animate-fadeIn">
            {activeTab === 'profile' && <ShopSubscriptionCard isDarkMode={isDarkMode} />}
            {activeTab === 'catalog' && <ProductInventoryManager isDarkMode={isDarkMode} />}
            {activeTab === 'orders' && <VendorOrdersManager isDarkMode={isDarkMode} />}
            {activeTab === 'finances' && <VendorWalletManager isDarkMode={isDarkMode} />}
          </div>
        )}
      </main>
    </div>
  );
}
