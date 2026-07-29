'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Truck, Cpu, HeartHandshake, RefreshCw, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { DeliveryOfflineManager, OfflineDeliveryProof } from '@/utils/deliveryOfflineSync';

type DeliveryAdminSyncPanelProps = {
  isDarkMode: boolean;
};

export default function DeliveryAdminSyncPanel({ isDarkMode }: DeliveryAdminSyncPanelProps) {
  const [offlineQueue, setOfflineQueue] = useState<OfflineDeliveryProof[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    // Charger la file d'attente des livraisons et preuves locales
    setOfflineQueue(DeliveryOfflineManager.getOfflineQueue());
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      const count = await DeliveryOfflineManager.syncWithServer();
      setOfflineQueue(DeliveryOfflineManager.getOfflineQueue());
      if (count > 0) {
        toast.success(`Synchronisation réussie : ${count} livraisons validées et transmises au Panel Admin et à la Blockchain FHT !`);
      } else {
        toast.info("Aucune donnée en attente de synchronisation.");
      }
    } catch (error) {
      toast.error("Échec de la synchronisation avec les serveurs NOVAKORAX.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/60 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <Truck size={18} />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider">Synchronisation Panel Admin • Novakorax Delivery</h3>
            <p className="text-[11px] text-slate-400">Pont de données en direct entre l'App Livreurs et le Control Center.</p>
          </div>
        </div>
        <button
          onClick={handleManualSync}
          disabled={isSyncing}
          className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-cyan-400 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.4)]"
        >
          <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} /> 
          {isSyncing ? 'Synchronisation...' : 'Forcer la synchro'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Preuves en attente (Hors-ligne)</span>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {offlineQueue.length} éléments
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Redevances Solidaires FHT</span>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            +{(offlineQueue.length * 1.50 + 42.50).toFixed(2)} €
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Statut de la liaison API</span>
          <div className="text-2xl font-black text-cyan-400 font-mono flex items-center gap-2">
            <ShieldCheck size={20} className="text-emerald-400" /> Connecté 🟢
          </div>
        </div>
      </div>

      {/* Liste des flux en attente de synchronisation s'il y en a */}
      {offlineQueue.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <AlertTriangle size={16} /> Données locales prêtes à être injectées dans le Panel Admin :
          </div>
          <div className="space-y-2">
            {offlineQueue.map((item, index) => (
              <div key={index} className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs font-mono">
                <span>Commande : <b>{item.orderId}</b></span>
                <span className="text-slate-400">{new Date(item.timestamp).toLocaleTimeString()}</span>
                <span className="text-amber-400">En attente de synchro</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <HeartHandshake className="text-emerald-400" size={24} />
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Synchronisation Automatique FHT & Vendeurs</h4>
            <p className="text-[11px] text-slate-300">Les validations de livraison mettent à jour instantanément les tableaux de bord des marchands et les compteurs de la Fondation.</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-emerald-400 px-3 py-1 rounded bg-emerald-500/20 border border-emerald-500/30">
          Actif 🟢
        </span>
      </div>
    </div>
  );
}