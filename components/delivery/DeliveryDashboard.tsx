'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Truck, QrCode, CheckCircle2, MapPin, Phone, Bot, ShieldCheck } from 'lucide-react';
import { DeliveryOrder, MOCK_DELIVERIES } from './deliveryConfig';

type DeliveryDashboardProps = {
  isDarkMode: boolean;
  courierName?: string;
};

export default function DeliveryDashboard({ isDarkMode, courierName = 'Chanique Mouamba' }: DeliveryDashboardProps) {
  const [deliveries, setDeliveries] = useState<DeliveryOrder[]>(MOCK_DELIVERIES);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  const handleValidateDelivery = (id: string, method: 'qr' | 'manual') => {
    setDeliveries(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, status: 'delivered' };
      }
      return item;
    }));
    toast.success(`🎉 Livraison validée (${method === 'qr' ? 'Scan QR Code' : 'Manuel'}) ! Notification envoyée au client et au Panel Admin.`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête App Livreurs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-purple-600 text-slate-950 font-bold shadow-lg">
            <Truck size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider flex items-center gap-2">
              Novakorax Delivery <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30 font-mono">Livreur Pro</span>
            </h3>
            <p className="text-xs text-slate-400">Connecté en direct au Panel Admin & Gestion de Boutique • Livreur : <span className="text-white font-bold">{courierName}</span></p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${
              activeTab === 'active' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            Courses Actives
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${
              activeTab === 'history' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            Historique & Stats
          </button>
        </div>
      </div>

      {/* Mode IA Livreurs & Itinéraires optimisés */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-purple-500/15 to-transparent border border-cyan-500/30 flex items-start gap-3">
        <Bot size={20} className="text-[#00E5FF] shrink-0 mt-0.5 animate-pulse" />
        <div className="text-xs text-slate-300 space-y-1">
          <span className="font-black text-[#00E5FF] uppercase">IA Master & Itinéraires Intelligents :</span>
          <p>Les trajets sont regroupés par zone pour optimiser vos déplacements, réduire la consommation de carburant et valider les micro-dons solidaires Fondation FHT.</p>
        </div>
      </div>

      {/* Liste des commandes */}
      <div className="space-y-4">
        {deliveries
          .filter(d => activeTab === 'active' ? d.status !== 'delivered' : d.status === 'delivered')
          .map((delivery) => (
            <div key={delivery.id} className="p-5 rounded-2xl border border-white/10 bg-black/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {delivery.orderNumber}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{delivery.storeName}</span>
                  {delivery.foundationMicroDonation && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">♥ Don FHT Inclus</span>
                  )}
                </div>

                <h4 className="text-base font-black text-white flex items-center gap-2">
                  <span>{delivery.customerName}</span>
                </h4>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <span className="flex items-center gap-1.5"><MapPin size={14} className="text-[#00E5FF]" /> {delivery.deliveryAddress}</span>
                  <a href={`tel:${delivery.customerPhone}`} className="flex items-center gap-1.5 text-cyan-400 hover:underline font-mono">
                    <Phone size={14} /> {delivery.customerPhone}
                  </a>
                </div>

                {delivery.aiOptimizedRoute && (
                  <p className="text-[11px] text-purple-300 font-mono italic">⚡ {delivery.aiOptimizedRoute}</p>
                )}
              </div>

              {/* Actions de validation */}
              <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                {delivery.status !== 'delivered' ? (
                  <>
                    <button
                      onClick={() => handleValidateDelivery(delivery.id, 'qr')}
                      className="px-4 py-2.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-black uppercase flex items-center gap-2 hover:bg-purple-500/30 transition-all cursor-pointer"
                    >
                      <QrCode size={16} /> Scanner QR
                    </button>
                    <button
                      onClick={() => handleValidateDelivery(delivery.id, 'manual')}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black uppercase flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:opacity-90 transition-all cursor-pointer"
                    >
                      <CheckCircle2 size={16} /> Valider Livraison
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-black uppercase flex items-center gap-2">
                    <ShieldCheck size={16} /> Livré avec succès ✓
                  </div>
                )}
              </div>

            </div>
          ))}

        {deliveries.filter(d => activeTab === 'active' ? d.status !== 'delivered' : d.status === 'delivered').length === 0 && (
          <div className="text-center py-12 text-slate-500 text-xs uppercase tracking-wider font-mono">
            Aucune course dans cette section pour le moment.
          </div>
        )}
      </div>

    </div>
  );
}