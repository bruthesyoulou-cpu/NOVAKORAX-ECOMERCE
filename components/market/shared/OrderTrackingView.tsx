'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Package, Truck, CheckCircle2, Clock, Bot, ArrowRight, ShieldCheck, Search } from 'lucide-react';

type OrderTrackingViewProps = {
  isDarkMode: boolean;
};

type Order = {
  id: string;
  reference: string;
  date: string;
  status: 'validated' | 'shipping' | 'delivered';
  itemsCount: number;
  total: number;
  store: string;
};

export default function OrderTrackingView({ isDarkMode }: OrderTrackingViewProps) {
  const [searchRef, setSearchRef] = useState<string>('');
  
  // Données factices pour illustrer les commandes en cours
  const [orders] = useState<Order[]>([
    {
      id: 'ord-1',
      reference: 'NVX-2026-8941',
      date: '24 Juillet 2026',
      status: 'shipping',
      itemsCount: 2,
      total: 160000,
      store: 'Boutique Officielle NOVAKORAX'
    },
    {
      id: 'ord-2',
      reference: 'NVX-2026-7230',
      date: '20 Juillet 2026',
      status: 'delivered',
      itemsCount: 1,
      total: 65000,
      store: 'Boutique NOVAKORAX PRO'
    }
  ]);

  const filteredOrders = orders.filter(order => 
    order.reference.toLowerCase().includes(searchRef.toLowerCase())
  );

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'validated':
        return <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1 w-fit"><Clock size={12} /> Validée par IA</span>;
      case 'shipping':
        return <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30 flex items-center gap-1 w-fit"><Truck size={12} /> En cours d'expédition</span>;
      case 'delivered':
        return <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 w-fit"><CheckCircle2 size={12} /> Livrée</span>;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn py-2">
      
      {/* En-tête de suivi */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl space-y-4 shadow-xl ${
        isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30' : 'bg-white border-[#FF7A00]/30'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Package size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">Suivi des Commandes IA</h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bot size={13} className="text-[#00E5FF]" /> Gouvernance IA Master & Logistique Actives
            </p>
          </div>
        </div>

        {/* Barre de recherche de commande */}
        <div className="flex items-center gap-2 p-2 rounded-2xl bg-black/40 border border-white/10">
          <Search size={18} className="text-[#00E5FF] ml-2" />
          <input
            type="text"
            placeholder="Rechercher par référence (ex: NVX-2026-8941)..."
            value={searchRef}
            onChange={(e) => setSearchRef(e.target.value)}
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none font-medium px-2"
          />
        </div>
      </div>

      {/* Liste des commandes */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2">Historique et états en direct</h4>

        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center rounded-3xl bg-black/40 border border-white/10 text-slate-400 space-y-2">
            <Package size={32} className="mx-auto text-slate-500" />
            <p className="text-xs font-medium">Aucune commande trouvée avec cette référence.</p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div key={order.id} className={`p-5 rounded-3xl border transition-all space-y-4 shadow-xl ${
              isDarkMode ? 'bg-black/60 border-white/10 hover:border-[#00E5FF]/40' : 'bg-slate-900 text-white border-white/10'
            }`}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-[#00E5FF] uppercase">{order.store}</span>
                  <h5 className="text-sm font-black text-white font-mono">{order.reference}</h5>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">{order.date}</span>
                  {getStatusBadge(order.status)}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="space-y-1">
                  <p className="text-xs text-slate-400">Articles : <span className="text-white font-bold">{order.itemsCount} produit(s)</span></p>
                  <p className="text-xs text-slate-400">Total réglé : <span className="text-[#FF7A00] font-mono font-black">{order.total.toLocaleString()} FCFA</span></p>
                </div>

                <button
                  onClick={() => toast.info(`Détails de la commande ${order.reference} chargés.`)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Détails</span> <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}