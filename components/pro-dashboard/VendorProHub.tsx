'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Store, TrendingUp, Users, PackageOpen, Loader2 } from 'lucide-react';
import VendorOrdersManager from '@/components/vendor/VendorOrdersManager';

export default function VendorProHub() {
  const [shopId, setShopId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasNewOrder, setHasNewOrder] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          // Bouchon : on simule que l'utilisateur a une boutique ID. 
          // En prod, on récupèrerait son shop_id depuis la table shops.
          setShopId(session.user.id);
        }
      } catch (err) {}
      setLoading(false);
    };
    init();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-purple-500" />
      </div>
    );
  }

  if (!shopId) {
    return (
      <div className="p-8 text-center text-slate-400">
        Authentification Pro requise.
      </div>
    );
  }

  return (
    <div className={`p-4 md:p-8 space-y-8 transition-all duration-300 ${
      hasNewOrder ? 'shadow-[inset_0_0_50px_#10B981] border border-emerald-500/50 rounded-3xl' : ''
    }`}>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
          <Store size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black uppercase tracking-widest text-white">Vendor Pro Hub</h1>
          <p className="text-sm font-mono text-purple-400 font-bold">Command Center & Logistique</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { title: "CA du jour", value: "345 000 F", icon: TrendingUp, color: "text-[#00E5FF]", bg: "bg-[#00E5FF]/10", border: "border-[#00E5FF]/30" },
          { title: "Visites Fiche", value: "1 204", icon: Users, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/30" },
          { title: "Commandes Actives", value: "14", icon: PackageOpen, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" },
        ].map((stat, i) => (
          <div key={i} className={`p-5 rounded-2xl ${stat.bg} border ${stat.border} flex flex-col justify-between`}>
            <div className="flex justify-between items-start">
              <h3 className="text-[10px] uppercase font-bold text-slate-400">{stat.title}</h3>
              <stat.icon size={16} className={stat.color} />
            </div>
            <p className={`text-2xl font-black font-mono mt-4 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-black uppercase text-white mb-4">Gestionnaire Kanban en Direct</h2>
        {/* Composant Kanban */}
        <VendorOrdersManager shopId={shopId} onNewOrderAlert={() => {
          setHasNewOrder(true);
          setTimeout(() => setHasNewOrder(false), 2000);
        }} />
      </div>
    </div>
  );
}
