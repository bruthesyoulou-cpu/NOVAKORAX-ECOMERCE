'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Store, Lock, Clock, CheckCircle2, ShieldCheck, Sparkles, 
  ArrowRight, RefreshCw, AlertTriangle
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import HubVendeurCard from '@/components/HubVendeurCard';
import ShopOnboardingWizard from '@/components/vendor/ShopOnboardingWizard';

type ShopManagementCardProps = {
  isDarkMode: boolean;
};

export default function ShopManagementCard({ isDarkMode }: ShopManagementCardProps) {
  const [shopStatus, setShopStatus] = useState<'none' | 'pending_approval' | 'active' | 'rejected'>('none');
  const [shopName, setShopName] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchUserShopStatus();

    const handleShopChange = () => {
      fetchUserShopStatus();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('novakorax_shop_created', handleShopChange);
      window.addEventListener('storage', handleShopChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('novakorax_shop_created', handleShopChange);
        window.removeEventListener('storage', handleShopChange);
      }
    };
  }, []);

  const fetchUserShopStatus = async () => {
    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id;

      if (!userId && typeof window !== 'undefined') {
        userId = sessionStorage.getItem('novakorax_collab_user_id') || undefined;
      }

      if (userId) {
        const { data: dbShops } = await supabase
          .from('shops')
          .select('*')
          .or(`user_id.eq.${userId},owner_id.eq.${userId}`)
          .limit(1);

        if (dbShops && dbShops.length > 0) {
          const shop = dbShops[0];
          setShopName(shop.name || shop.shop_name || 'Ma Boutique');
          if (shop.status === 'active' || shop.status === 'approved') {
            setShopStatus('active');
          } else if (shop.status === 'pending_approval' || shop.status === 'draft') {
            setShopStatus('pending_approval');
          } else if (shop.status === 'rejected') {
            setShopStatus('rejected');
          }
          setLoading(false);
          return;
        }
      }

      // Vérification secours LocalStorage
      if (typeof window !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('novakorax_shop_')) {
            try {
              const localShop = JSON.parse(localStorage.getItem(key) || '{}');
              if (localShop.id) {
                setShopName(localShop.name || localShop.shop_name || 'Ma Boutique');
                if (localShop.status === 'active' || localShop.status === 'approved') {
                  setShopStatus('active');
                } else {
                  setShopStatus('pending_approval');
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
      <div className={`p-8 rounded-3xl border backdrop-blur-2xl text-center space-y-3 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <RefreshCw className="animate-spin mx-auto text-[#00E5FF]" size={32} />
        <p className="text-xs font-mono">Vérification de l&apos;accès marchand...</p>
      </div>
    );
  }

  // CAS 1 : Aucune boutique créée -> Proposer le wizard d'inscription
  if (shopStatus === 'none') {
    return (
      <div className="space-y-6">
        <ShopOnboardingWizard isDarkMode={isDarkMode} onComplete={fetchUserShopStatus} />
      </div>
    );
  }

  // CAS 2 : Boutique en attente de validation (Cadenas SAS de Sécurité)
  if (shopStatus === 'pending_approval') {
    return (
      <div className={`p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 text-center ${
        isDarkMode ? 'bg-[#0E244E]/90 border-amber-500/30 text-white' : 'bg-white border-amber-500/30 text-slate-950'
      }`}>
        <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/40 animate-pulse">
          <Lock size={32} />
        </div>

        <div className="space-y-2 max-w-md mx-auto">
          <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
            🔒 Carte Verrouillée • Validation SAS Admin En Cours
          </span>
          <h3 className="text-xl font-black uppercase tracking-wider text-amber-300">
            Dossier &quot;{shopName}&quot; sous examen
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Votre dossier d&apos;inscription marchand a été transmis avec succès. L&apos;IA Master et le Super Admin examinent actuellement votre demande (Validation sous 24-48h).
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 text-xs font-mono space-y-1 max-w-md mx-auto text-left">
          <div className="flex justify-between text-slate-400">
            <span>Boutique :</span> <strong className="text-white">{shopName}</strong>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>SAS Anti-Spam :</span> <span className="text-amber-400 font-bold">Examen En Cours</span>
          </div>
        </div>

        <button 
          onClick={fetchUserShopStatus}
          className="px-5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2"
        >
          <RefreshCw size={14} /> Vérifier le statut en temps réel
        </button>
      </div>
    );
  }

  // CAS 3 : Boutique validée & active -> Déblocage complet du Hub Vendeur Pro
  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
        <span className="flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-400" /> CARTE GESTION BOUTIQUE DÉBLOQUÉE
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px]">
          STATUT : ACTIF (100% Vérifié)
        </span>
      </div>

      <HubVendeurCard isDarkMode={isDarkMode} />
    </div>
  );
}
