'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { DollarSign, Package, ShoppingBag, Star, TrendingUp } from 'lucide-react';

export interface VendorStats {
  total_revenue_fcfa: number;
  pending_orders: number;
  active_products: number;
  max_quota: number;
  rating: number;
}

export default function VendorOverviewTab({ shopId }: { shopId: string }) {
  const [stats, setStats] = useState<VendorStats>({
    total_revenue_fcfa: 0, pending_orders: 0, active_products: 0, max_quota: 50, rating: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase.rpc('get_vendor_dashboard_stats', { p_shop_id: shopId });
      if (data && !error) {
        setStats(data as VendorStats);
      }
    } catch (err: unknown) {
      console.warn('[Overview] fetch:', err);
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) return <div className="p-8 text-center text-slate-400 animate-pulse font-mono text-sm">Chargement des métriques...</div>;

  const quotaPercent = Math.min(100, (stats.active_products / stats.max_quota) * 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn">
      {/* CA NET */}
      <div className="p-5 rounded-2xl bg-black/20 border border-emerald-500/30 hover:border-emerald-500/60 transition-all">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl"><DollarSign size={20} /></div>
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1"><TrendingUp size={12}/> +12%</span>
        </div>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Chiffre d'Affaires Net</p>
        <h3 className="text-2xl font-black text-white mt-1">{stats.total_revenue_fcfa.toLocaleString('fr-FR')} FCFA</h3>
      </div>

      {/* COMMANDES EN ATTENTE */}
      <div className="p-5 rounded-2xl bg-black/20 border border-orange-500/30 hover:border-orange-500/60 transition-all">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 bg-orange-500/20 text-orange-400 rounded-xl"><Package size={20} /></div>
          {stats.pending_orders > 0 && <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />}
        </div>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Commandes en Attente</p>
        <h3 className="text-2xl font-black text-white mt-1">{stats.pending_orders}</h3>
      </div>

      {/* ARTICLES EN LIGNE & QUOTA */}
      <div className="p-5 rounded-2xl bg-black/20 border border-cyan-500/30 hover:border-cyan-500/60 transition-all">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-xl"><ShoppingBag size={20} /></div>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded-full">{stats.active_products} / {stats.max_quota}</span>
        </div>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Articles en Ligne</p>
        <div className="mt-3 w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-cyan-500 rounded-full transition-all" style={{ width: `${quotaPercent}%` }} />
        </div>
      </div>

      {/* RÉPUTATION */}
      <div className="p-5 rounded-2xl bg-black/20 border border-purple-500/30 hover:border-purple-500/60 transition-all">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 bg-purple-500/20 text-purple-400 rounded-xl"><Star size={20} /></div>
          <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-1 rounded-full">Top Marchand</span>
        </div>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Note & Réputation</p>
        <h3 className="text-2xl font-black text-white mt-1 flex items-center gap-2">
          {stats.rating.toFixed(1)} <span className="text-sm text-slate-500">/ 5.0</span>
        </h3>
      </div>
    </div>
  );
}
