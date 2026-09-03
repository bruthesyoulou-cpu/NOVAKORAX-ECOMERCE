'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { CreditCard, Wallet, Store, ShieldCheck, CheckCircle2, Clock, RefreshCcw, Loader2, Heart, Smartphone } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type Payout = {
  id: string;
  vendor_id: string;
  vendor_name: string;
  amount_fcfa: number;
  payment_channel: 'Wave' | 'Orange Money';
  phone_number: string;
  status: 'pending' | 'completed' | 'rejected';
  created_at: string;
};

type Subscription = {
  id: string;
  shop_name: string;
  plan_tier: 'BASIC' | 'PRO' | 'COLLECTOR';
  status: 'active' | 'past_due' | 'canceled';
  amount_fcfa: number;
};

type PayoutsKpis = {
  totalSubscriptionRevenue: number;
  activeSubscriptions: number;
  pendingWithdrawalsCount: number;
  pendingWithdrawalsAmount: number;
};

export default function AdminSubscriptionsPayoutsTab({ isDarkMode }: { isDarkMode: boolean }) {
  const [kpis, setKpis] = useState<PayoutsKpis>({
    totalSubscriptionRevenue: 0,
    activeSubscriptions: 0,
    pendingWithdrawalsCount: 0,
    pendingWithdrawalsAmount: 0
  });

  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) setCurrentUser(session.user);
      } catch (err) {}
    };
    getSession();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch KPIs
      const { data: kpiData, error: kpiError } = await supabase.rpc('get_subscriptions_and_payouts_kpis');
      if (!kpiError && kpiData) {
        setKpis({
          totalSubscriptionRevenue: kpiData.total_subscription_revenue || 0,
          activeSubscriptions: kpiData.active_subscriptions || 0,
          pendingWithdrawalsCount: kpiData.pending_withdrawals_count || 0,
          pendingWithdrawalsAmount: kpiData.pending_withdrawals_amount || 0
        });
      }

      // 2. Fetch Payouts en attente
      const { data: payoutData, error: payoutError } = await supabase
        .from('vendor_payouts')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!payoutError && payoutData) {
        setPayouts(payoutData);
      } else {
        setPayouts([]);
      }

      // 3. Fetch Subscriptions actives (aperçu rapide)
      const { data: subData, error: subError } = await supabase
        .from('shop_subscriptions')
        .select('id, shop_name, plan_tier, status, amount_fcfa')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(10);
        
      if (!subError && subData) {
        setSubscriptions(subData);
      } else {
        setSubscriptions([]);
      }

    } catch (err) {
      setPayouts([]);
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // 📡 CDC WebSockets Realtime
    const channel = supabase
      .channel(`admin:payouts-${Math.random()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vendor_payouts' }, () => {
        toast.info("💸 Nouvelle demande de retrait vendeur/livreur détectée !");
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shop_subscriptions' }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleApprovePayout = async (payoutId: string) => {
    if (!currentUser) {
      toast.error("Non autorisé.");
      return;
    }

    setActionLoadingId(payoutId);
    try {
      const { error } = await supabase.rpc('approve_vendor_payout_sovereign', {
        p_payout_id: payoutId,
        p_admin_id: currentUser.id,
        p_tx_ref: `TX-LIVE-${new Date().getTime()}`
      });

      if (!error) {
        toast.success("✅ Virement validé : fonds transmis au marchand.");
        fetchData();
      } else {
        toast.error("Échec de la validation du virement.");
      }
    } catch (err) {
      toast.error("Erreur réseau RPC.");
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-500/25 text-amber-400 border border-amber-500/30">
            <Wallet size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Souscriptions & Paiements</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 uppercase border border-amber-500/30">
                Live CDC 📡
              </span>
            </div>
            <p className="text-xs text-slate-400">Trésorerie marchande, validation des virements Wave/Orange Money et abonnements.</p>
          </div>
        </div>

        <button 
          onClick={fetchData}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-sm flex items-center gap-2 transition-all"
        >
          <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-emerald-400"><CreditCard size={16} /><span className="text-xs font-bold uppercase">Revenus Abonnements</span></div>
          <span className="text-xl font-black font-mono text-emerald-400">{kpis.totalSubscriptionRevenue.toLocaleString()} F</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-indigo-400"><Store size={16} /><span className="text-xs font-bold uppercase">Abonnements Actifs</span></div>
          <span className="text-2xl font-black font-mono">{kpis.activeSubscriptions}</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-amber-400"><Clock size={16} /><span className="text-xs font-bold uppercase">Retraits en Attente</span></div>
          <span className="text-2xl font-black font-mono text-amber-400">{kpis.pendingWithdrawalsCount}</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-rose-400"><Wallet size={16} /><span className="text-xs font-bold uppercase">Total à Décaisser</span></div>
          <span className="text-xl font-black font-mono text-rose-400">{kpis.pendingWithdrawalsAmount.toLocaleString()} F</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Colonne 1 : File d'attente Retraits */}
        <div className="space-y-4">
          <h4 className="font-bold flex items-center gap-2 text-amber-400"><Clock size={18} /> DEMANDES DE RETRAIT</h4>
          
          <div className="space-y-3">
            {loading ? (
               <div className="text-center p-8 text-slate-400 animate-pulse font-mono">Recherche de requêtes...</div>
            ) : payouts.length === 0 ? (
               <div className="text-center p-8 text-slate-400 border border-white/5 rounded-2xl bg-black/20">Aucune demande en attente.</div>
            ) : (
              payouts.map(payout => (
                <div key={payout.id} className={`p-4 rounded-2xl border flex flex-col gap-3 transition-all ${
                  payout.status === 'pending' ? 'bg-amber-500/10 border-amber-500/20' : 'bg-black/40 border-white/10 opacity-70'
                }`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-bold text-white text-sm">{payout.vendor_name}</h5>
                      <span className="text-xs text-slate-400 font-mono mt-1 block">{new Date(payout.created_at).toLocaleString()}</span>
                    </div>
                    {payout.status === 'pending' ? (
                       <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">EN ATTENTE</span>
                    ) : (
                       <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                         <CheckCircle2 size={10} /> EFFECTUÉ
                       </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center p-3 bg-black/40 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2">
                      <Smartphone size={16} className={payout.payment_channel === 'Wave' ? 'text-blue-400' : 'text-orange-400'} />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold">{payout.payment_channel}</span>
                        <span className="text-[10px] font-mono text-slate-400">{payout.phone_number}</span>
                      </div>
                    </div>
                    <span className="font-black text-lg font-mono text-white">{payout.amount_fcfa.toLocaleString()} F</span>
                  </div>

                  {payout.status === 'pending' && (
                    <button 
                      onClick={() => handleApprovePayout(payout.id)}
                      disabled={actionLoadingId === payout.id}
                      className="w-full py-2.5 bg-gradient-to-r from-emerald-500/80 to-emerald-400/80 hover:from-emerald-500 hover:to-emerald-400 text-emerald-950 font-black rounded-xl text-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50 mt-1"
                    >
                      {actionLoadingId === payout.id ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                      ✅ APPROUVER LE VIREMENT
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Colonne 2 : Abonnements & FHT */}
        <div className="space-y-6">
          <div className="space-y-4">
             <h4 className="font-bold flex items-center gap-2 text-indigo-400"><Store size={18} /> APERÇU DES ABONNEMENTS</h4>
             <div className="space-y-2">
               {loading ? (
                 <div className="text-center p-4 text-slate-400 animate-pulse font-mono text-sm">Chargement...</div>
               ) : subscriptions.length === 0 ? (
                 <div className="text-center p-4 text-slate-400 border border-white/5 rounded-xl bg-black/20 text-sm">Aucun abonnement.</div>
               ) : (
                 subscriptions.map(sub => (
                   <div key={sub.id} className="p-3 bg-black/40 rounded-xl border border-white/5 flex justify-between items-center">
                     <div>
                       <span className="font-bold text-sm text-white block">{sub.shop_name}</span>
                       <span className="text-[10px] text-slate-400 font-mono">Forfait {sub.plan_tier}</span>
                     </div>
                     <div className="text-right">
                        <span className="text-xs font-bold text-emerald-400 block">{sub.amount_fcfa.toLocaleString()} F</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">ACTIF</span>
                     </div>
                   </div>
                 ))
               )}
             </div>
          </div>

          <div className="p-5 bg-gradient-to-br from-rose-900/40 to-black/60 rounded-2xl border border-rose-500/30 flex items-start gap-4">
            <div className="w-12 h-12 bg-rose-500/20 rounded-full flex items-center justify-center text-rose-400 flex-shrink-0">
              <Heart size={24} />
            </div>
            <div>
              <h5 className="font-bold text-rose-400 mb-1 flex items-center gap-2">
                <ShieldCheck size={16} /> Sanctuarisation FHT (2%)
              </h5>
              <p className="text-xs text-slate-300">
                Les décaissements affichés incluent la ponction automatique de 2% sur chaque transaction marchande. Ces fonds sont redirigés au centime près vers la trésorerie de la Fondation Heaven Terrence.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
