'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Truck, MapPin, Phone, CheckCircle2, ShieldCheck, QrCode, Navigation, Menu, X } from 'lucide-react';
import { MOCK_DELIVERIES, DeliveryOrder } from './deliveryConfig';

type DeliveryHubMobileViewProps = {
  isDarkMode: boolean;
};

export default function DeliveryHubMobileView({ isDarkMode }: DeliveryHubMobileViewProps) {
  const [deliveries, setDeliveries] = useState<DeliveryOrder[]>(MOCK_DELIVERIES);
  const [filter, setFilter] = useState<'all' | 'pending' | 'delivered'>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleQuickAction = (id: string, actionType: 'validate' | 'navigate') => {
    if (actionType === 'validate') {
      setDeliveries(prev => prev.map(d => d.id === id ? { ...d, status: 'delivered' } : d));
      toast.success("✅ Livraison confirmée et synchronisée avec le Panel Admin !");
    } else {
      toast.info("🗺️ Lancement de l'itinéraire GPS optimisé par IA...");
    }
  };

  const filteredDeliveries = deliveries.filter(d => {
    if (filter === 'pending') return d.status !== 'delivered';
    if (filter === 'delivered') return d.status === 'delivered';
    return true;
  });

  return (
    <div className={`w-full max-w-md mx-auto p-4 rounded-3xl border shadow-2xl space-y-5 transition-all ${
      isDarkMode ? 'bg-[#0A192F] border-[#00E5FF]/30 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
    }`}>
      
      {/* Header Mobile Compact */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-[#00E5FF] to-purple-600 text-slate-950 font-bold shadow-md">
            <Truck size={20} />
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider">Novakorax Delivery</h2>
            <p className="text-[10px] text-emerald-400 font-mono">● En ligne & Synchronisé</p>
          </div>
        </div>

        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-white/10 text-white md:hidden"
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Filtres tactiles rapides */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`py-2 px-2 rounded-xl text-[11px] font-bold uppercase transition-all ${
            filter === 'all' ? 'bg-[#00E5FF] text-slate-950 shadow-sm' : 'bg-white/5 text-slate-400'
          }`}
        >
          Toutes ({deliveries.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`py-2 px-2 rounded-xl text-[11px] font-bold uppercase transition-all ${
            filter === 'pending' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-white/5 text-slate-400'
          }`}
        >
          À faire
        </button>
        <button
          onClick={() => setFilter('delivered')}
          className={`py-2 px-2 rounded-xl text-[11px] font-bold uppercase transition-all ${
            filter === 'delivered' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'bg-white/5 text-slate-400'
          }`}
        >
          Livrées
        </button>
      </div>

      {/* Liste des cartes optimisées mobile */}
      <div className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
        {filteredDeliveries.map((item) => (
          <div 
            key={item.id} 
            className="p-4 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md space-y-3 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
                {item.orderNumber}
              </span>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                item.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {item.status === 'delivered' ? 'Livré ✓' : 'En transit 🚚'}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-black text-white">{item.customerName}</h3>
              <p className="text-xs text-slate-300 flex items-center gap-1.5">
                <MapPin size={13} className="text-[#00E5FF] shrink-0" /> {item.deliveryAddress}
              </p>
            </div>

            {/* Actions tactiles mobiles (Gros boutons ergonomiques) */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
              <a
                href={`tel:${item.customerPhone}`}
                className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
              >
                <Phone size={14} className="text-cyan-400" /> Appeler
              </a>

              <button
                onClick={() => handleQuickAction(item.id, 'navigate')}
                className="py-2.5 px-3 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
              >
                <Navigation size={14} /> GPS
              </button>
            </div>

            {item.status !== 'delivered' && (
              <button
                onClick={() => handleQuickAction(item.id, 'validate')}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
              >
                <CheckCircle2 size={16} /> Valider la livraison
              </button>
            )}
          </div>
        ))}

        {filteredDeliveries.length === 0 && (
          <div className="text-center py-8 text-slate-500 text-xs font-mono uppercase">
            Aucune course trouvée.
          </div>
        )}
      </div>

    </div>
  );
}