'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { ShoppingBag, CheckCircle, QrCode, X } from 'lucide-react';

export interface VendorOrder {
  id: string;
  customer_name: string;
  total_amount: number;
  status: string;
  created_at: string;
}

export default function VendorOrdersManager({ shopId }: { shopId: string }) {
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [qrModal, setQrModal] = useState<{ isOpen: boolean, orderId: string | null }>({ isOpen: false, orderId: null });

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data, error } = await supabase.from('orders').select('*').eq('shop_id', shopId).eq('status', 'pending');
        if (data && !error) setOrders(data as VendorOrder[]);
      } catch (err) { console.warn(err); }
    };
    fetchOrders();

    const channel = supabase.channel(`orders:vendor-${shopId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders', filter: `shop_id=eq.${shopId}` }, (payload) => {
        const newOrder = payload.new as VendorOrder;
        setOrders(prev => [newOrder, ...prev]);
        toast.success(`Nouvelle commande de ${newOrder.customer_name} !`);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [shopId]);

  const handleMarkReady = async (orderId: string) => {
    try {
      const { error } = await supabase.from('orders').update({ status: 'ready_for_pickup' }).eq('id', orderId);
      if (!error) {
        setOrders(prev => prev.filter(o => o.id !== orderId));
        setQrModal({ isOpen: true, orderId });
        toast.success("Commande prête ! Le livreur est notifié.");
      }
    } catch (err: unknown) {
      toast.error("Erreur réseau.");
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="p-2.5 rounded-xl border bg-orange-500/15 border-orange-500/30">
          <ShoppingBag size={24} className="text-orange-400" />
        </div>
        <div>
          <h2 className="text-lg font-black uppercase tracking-wider text-white">Flux des Commandes en Direct</h2>
          <p className="text-xs text-slate-400 font-mono flex items-center gap-2">
             Écoute WebSocket active sur orders:vendor-{shopId.substring(0,6)}...
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="p-12 text-center border border-white/10 bg-black/20 rounded-3xl text-slate-400">
           Aucune commande en attente.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {orders.map(order => (
             <div key={order.id} className="p-5 rounded-2xl bg-black/30 border border-white/10 flex flex-col gap-4 hover:border-orange-500/50 transition">
                <div className="flex justify-between items-start">
                   <div>
                      <h4 className="text-sm font-bold text-white">{order.customer_name}</h4>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">ID: {order.id.split('-')[0]}</p>
                   </div>
                   <span className="text-sm font-black text-emerald-400">{order.total_amount.toLocaleString('fr-FR')} FCFA</span>
                </div>
                <button onClick={() => handleMarkReady(order.id)} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition">
                   <CheckCircle size={16} /> Marquer prêt pour enlèvement
                </button>
             </div>
           ))}
        </div>
      )}

      {/* QR CODE MODAL */}
      {qrModal.isOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="w-full max-w-sm bg-white rounded-3xl p-8 flex flex-col items-center relative">
               <button onClick={() => setQrModal({ isOpen: false, orderId: null })} className="absolute top-4 right-4 text-slate-400 hover:text-black"><X size={20}/></button>
               <h3 className="text-lg font-black text-black uppercase tracking-wider mb-2">Code d'Expédition</h3>
               <p className="text-xs text-slate-500 text-center mb-6">À scanner par le livreur Novakorax lors du retrait.</p>
               <div className="p-4 bg-slate-100 rounded-2xl flex items-center justify-center border-4 border-black border-dashed">
                  <QrCode size={120} className="text-black" />
               </div>
               <p className="text-[10px] font-mono text-slate-400 mt-6">{qrModal.orderId}</p>
            </div>
         </div>
      )}
    </div>
  );
}
