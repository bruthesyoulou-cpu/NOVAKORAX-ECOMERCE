'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Package, Truck, CheckCircle2, QrCode } from 'lucide-react';
import { playSystemTone } from '@/lib/hardware/audioSynthesizer';
import { triggerHapticClick } from '@/utils/haptic';

type Order = {
  id: string;
  customer_name: string;
  customer_phone: string;
  net_amount: number;
  status: 'preparing' | 'in_transit' | 'delivered';
};

export default function VendorOrdersManager({ shopId, onNewOrderAlert }: { shopId: string, onNewOrderAlert?: () => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase.rpc('get_vendor_kanban_orders', { p_shop_id: shopId });
      if (!error && data) {
        setOrders(data);
      }
    } catch (err) {}
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();

    // Écoute WebSockets : Détection d'une nouvelle commande ou paiement validé
    const channel = supabase.channel(`orders:vendor-${shopId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'orders',
        filter: `shop_id=eq.${shopId}`
      }, (payload: any) => {
        if (payload.new && payload.new.order_status === 'paid') {
          // ALERTE TEMPS RÉEL
          playSystemTone('cash_register');
          if (onNewOrderAlert) onNewOrderAlert();
          // Re-fetch orders for the Kanban
          fetchOrders();
        } else {
          fetchOrders();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [shopId]);

  const advanceStatus = async (orderId: string, currentStatus: string) => {
    triggerHapticClick();
    let nextStatus = 'ready_for_pickup';
    if (currentStatus === 'in_transit') nextStatus = 'delivered'; // Exemple de flux

    try {
      const { error } = await supabase.rpc('advance_vendor_order_status', {
        p_order_id: orderId,
        p_shop_id: shopId,
        p_next_status: nextStatus
      });
      if (!error) {
        fetchOrders(); // Sync
      }
    } catch (err) {}
  };

  const preparingOrders = orders.filter(o => o.status === 'preparing' || (o as any).order_status === 'paid' || (o as any).status === 'paid');
  const transitOrders = orders.filter(o => o.status === 'in_transit' || (o as any).order_status === 'ready_for_pickup');
  const deliveredOrders = orders.filter(o => o.status === 'delivered' || (o as any).order_status === 'delivered');

  if (loading) {
    return <div className="h-64 flex items-center justify-center border border-white/10 rounded-2xl bg-white/5 animate-pulse" />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      
      {/* Colonne 1 : À PRÉPARER */}
      <div className="bg-black/40 border border-emerald-500/30 rounded-3xl p-4 flex flex-col gap-4">
        <h3 className="text-emerald-400 font-black text-sm uppercase tracking-widest flex items-center gap-2">
          <Package size={16} /> À préparer <span className="ml-auto bg-emerald-500/20 px-2 py-0.5 rounded-md text-[10px]">{preparingOrders.length}</span>
        </h3>
        
        {preparingOrders.map(order => (
          <div key={order.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:border-emerald-500/50 transition-colors animate-fadeIn">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-mono text-slate-400">#{order.id.split('-').pop()}</span>
              <span className="text-xs font-mono font-black text-emerald-400">{order.net_amount?.toLocaleString() || '---'} F</span>
            </div>
            <p className="text-sm font-bold text-white">{order.customer_name || 'Client'}</p>
            <p className="text-xs text-slate-400 mb-4">{order.customer_phone || '---'}</p>
            
            <button 
              onClick={() => advanceStatus(order.id, 'preparing')}
              className="w-full py-2.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-black uppercase rounded-xl hover:bg-emerald-500/30 transition-all flex items-center justify-center gap-2"
            >
              <QrCode size={14} /> Prêt pour Ramassage
            </button>
          </div>
        ))}
      </div>

      {/* Colonne 2 : EN TRANSIT */}
      <div className="bg-black/40 border border-amber-500/30 rounded-3xl p-4 flex flex-col gap-4">
        <h3 className="text-amber-400 font-black text-sm uppercase tracking-widest flex items-center gap-2">
          <Truck size={16} /> En Transit <span className="ml-auto bg-amber-500/20 px-2 py-0.5 rounded-md text-[10px]">{transitOrders.length}</span>
        </h3>
        
        {transitOrders.map(order => (
          <div key={order.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl opacity-80">
             <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-mono text-slate-400">#{order.id.split('-').pop()}</span>
            </div>
            <p className="text-sm font-bold text-white mb-2">{order.customer_name || 'Client'}</p>
            <div className="px-3 py-2 bg-amber-500/10 rounded-xl border border-amber-500/20 text-[10px] text-amber-300 flex items-center gap-2">
              <Truck size={12} /> Pris en charge par Novakorax Delivery
            </div>
          </div>
        ))}
      </div>

      {/* Colonne 3 : LIVRÉES */}
      <div className="bg-black/40 border border-slate-700/50 rounded-3xl p-4 flex flex-col gap-4">
        <h3 className="text-slate-400 font-black text-sm uppercase tracking-widest flex items-center gap-2">
          <CheckCircle2 size={16} /> Livrées <span className="ml-auto bg-slate-800 px-2 py-0.5 rounded-md text-[10px] text-slate-300">{deliveredOrders.length}</span>
        </h3>
        
        {deliveredOrders.map(order => (
          <div key={order.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl opacity-60">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-mono text-slate-500">#{order.id.split('-').pop()}</span>
              <span className="text-xs font-mono font-bold text-slate-400">{order.net_amount?.toLocaleString() || '---'} F</span>
            </div>
            <p className="text-sm font-medium text-slate-300 mb-2">{order.customer_name || 'Client'}</p>
            <div className="px-3 py-1.5 bg-emerald-500/10 rounded-lg text-[10px] text-emerald-400 flex items-center gap-1.5 w-max">
              <CheckCircle2 size={12} /> Fonds libérés
            </div>
          </div>
        ))}
      </div>
      
    </div>
  );
}
