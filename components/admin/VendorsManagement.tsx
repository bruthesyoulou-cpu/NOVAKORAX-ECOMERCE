'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Package, CheckCircle, XCircle, Search, RefreshCw, Store, AlertTriangle, ShieldCheck } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type VendorsManagementProps = {
  isDarkMode: boolean;
};

type Shop = {
  id: string;
  name: string;
  status: 'active' | 'pending' | 'suspended';
  subscription_plan: 'particulier' | 'basic' | 'pro' | 'collector';
  product_count: number;
  owner_name: string;
  owner_email: string;
  created_at: string;
};

export default function VendorsManagement({ isDarkMode }: VendorsManagementProps) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    // Session fetching safely without .catch()
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) setCurrentUser(session.user);
      } catch (err) {}
    };
    getSession();
  }, []);

  const fetchShops = async () => {
    setLoading(true);
    try {
      // Requête réelle complète avec relation profiles
      const { data, error } = await supabase
        .from('shops')
        .select(`
          id, 
          name, 
          status, 
          subscription_plan, 
          created_at,
          profiles:owner_id(full_name, email)
        `)
        .order('created_at', { ascending: false });

      if (!error && data) {
        // En l'absence de count direct facile sur products dans la même requête sans fonction RPC dédiée,
        // On récupère le count à part.
        const { data: productsData, error: prodError } = await supabase.from('products').select('shop_id');
        
        let productCounts: Record<string, number> = {};
        if (!prodError && productsData) {
          productsData.forEach(p => {
            if (p.shop_id) {
              productCounts[p.shop_id] = (productCounts[p.shop_id] || 0) + 1;
            }
          });
        }

        const formattedShops: Shop[] = data.map((s: any) => ({
          id: s.id,
          name: s.name,
          status: s.status,
          subscription_plan: s.subscription_plan || 'particulier',
          product_count: productCounts[s.id] || 0,
          owner_name: s.profiles?.full_name || 'Inconnu',
          owner_email: s.profiles?.email || 'N/A',
          created_at: s.created_at
        }));
        
        setShops(formattedShops);
      } else {
        setShops([]);
      }
    } catch (err) {
      setShops([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();

    // 📡 Synchronisation WebSockets Temps Réel
    const channel = supabase
      .channel('admin:shops-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shops' }, (payload) => {
        toast.info("🏪 Télémétrie : Statut ou inscription boutique mis à jour !");
        fetchShops();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Action RPC Souveraine
  const handleToggleStatus = async (shopId: string, newStatus: 'active' | 'suspended' | 'pending') => {
    if (!currentUser) {
      toast.error("Veuillez vous connecter en tant qu'administrateur.");
      return;
    }

    toast.info("⏳ Application de la sanction/approbation en cours...");
    
    try {
      const { error } = await supabase.rpc('toggle_shop_status', {
        p_shop_id: shopId,
        p_new_status: newStatus,
        p_admin_id: currentUser.id
      });

      if (!error) {
        toast.success(`✅ IA Master : Boutique passée au statut [${newStatus.toUpperCase()}]`);
        fetchShops();
      } else {
        toast.error("Erreur RPC. Impossible d'appliquer le statut.");
      }
    } catch (err) {
      toast.error("Erreur réseau lors de l'appel RPC.");
    }
  };

  const getQuota = (plan: string) => {
    switch (plan) {
      case 'particulier': return 5;
      case 'basic': return 25;
      case 'pro': return 100;
      case 'collector': return 'Illimité';
      default: return 5;
    }
  };

  const getPlanLabel = (plan: string) => {
    switch (plan) {
      case 'particulier': return 'Particulier (0 F)';
      case 'basic': return 'Basic (10k F)';
      case 'pro': return 'Pro Business (25k F)';
      case 'collector': return 'Collector Elite (50k F)';
      default: return 'Particulier';
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-500/25 to-purple-500/25 text-indigo-400 border border-indigo-500/30">
            <Store size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Hub de Supervision Marchande</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 uppercase border border-indigo-500/30">
                IA Master Actif 🛡️
              </span>
            </div>
            <p className="text-xs text-slate-400">Contrôle opérationnel des boutiques et arbitrage KYC.</p>
          </div>
        </div>

        <button 
          onClick={fetchShops}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-sm flex items-center gap-2 transition-all"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {/* Tableau / Grille des Boutiques */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center p-12 text-slate-400 animate-pulse font-mono">Synchronisation CDC en cours...</div>
        ) : shops.length === 0 ? (
          <div className="text-center p-12 text-slate-400 border border-white/5 rounded-2xl bg-black/20">Aucune boutique enregistrée.</div>
        ) : (
          shops.map(shop => (
            <div key={shop.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 flex flex-col md:flex-row items-center gap-6 justify-between hover:border-indigo-500/30 transition-all">
              
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <h4 className="font-bold text-lg">{shop.name}</h4>
                  {shop.status === 'active' && <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/20">🟢 ACTIF</span>}
                  {shop.status === 'pending' && <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/20">🟠 EN ATTENTE</span>}
                  {shop.status === 'suspended' && <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/20">⛔ SUSPENDU</span>}
                </div>
                
                <div className="text-xs text-slate-400 flex flex-wrap gap-4">
                  <span>Créateur: <strong className="text-white">{shop.owner_name}</strong></span>
                  <span>Contact: <strong className="text-white">{shop.owner_email}</strong></span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1">
                <span className="text-xs font-bold text-indigo-300">{getPlanLabel(shop.subscription_plan)}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  Quota : <strong className={shop.product_count >= (typeof getQuota(shop.subscription_plan) === 'number' ? getQuota(shop.subscription_plan) as number : 9999) ? 'text-rose-400' : 'text-emerald-400'}>
                    {shop.product_count}
                  </strong> / {getQuota(shop.subscription_plan)} articles
                </span>
              </div>

              <div className="flex items-center gap-2 border-l border-white/10 pl-6">
                {shop.status === 'pending' && (
                  <button onClick={() => handleToggleStatus(shop.id, 'active')} className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all" title="Approuver la boutique">
                    <ShieldCheck size={18} />
                  </button>
                )}
                {(shop.status === 'active' || shop.status === 'pending') && (
                  <button onClick={() => handleToggleStatus(shop.id, 'suspended')} className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 transition-all" title="Suspendre (Geler le Market)">
                    <AlertTriangle size={18} />
                  </button>
                )}
                {shop.status === 'suspended' && (
                  <button onClick={() => handleToggleStatus(shop.id, 'active')} className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all" title="Réactiver">
                    <RefreshCw size={18} />
                  </button>
                )}
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
}