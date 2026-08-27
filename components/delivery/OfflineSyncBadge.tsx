'use client';

import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { triggerHapticSuccess, triggerHapticWarning } from '@/utils/haptic';
import { DeliveryOfflineManager } from '@/utils/deliveryOfflineSync';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

export default function OfflineSyncBadge() {
  const [isOnline, setIsOnline] = useState(true);
  const [queueLength, setQueueLength] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsOnline(navigator.onLine);
    updateQueueLength();

    const handleOnline = async () => {
      setIsOnline(true);
      triggerHapticSuccess();
      toast.success("Connexion internet rétablie ! Lancement de la synchronisation...");
      await syncQueue();
    };

    const handleOffline = () => {
      setIsOnline(false);
      triggerHapticWarning();
      toast.warning("Connexion internet perdue. Mode Hors-Ligne activé.");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Écouter les changements locaux sur le localStorage pour mettre à jour la jauge
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'novakorax_delivery_offline_queue') {
        updateQueueLength();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Un intervalle régulier pour actualiser la longueur de la file
    const interval = setInterval(updateQueueLength, 3000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const updateQueueLength = () => {
    const queue = DeliveryOfflineManager.getOfflineQueue();
    setQueueLength(queue.length);
  };

  const syncQueue = async () => {
    if (syncing) return;
    setSyncing(true);

    try {
      const queue = DeliveryOfflineManager.getOfflineQueue();
      if (queue.length === 0) {
        setSyncing(false);
        return;
      }

      let successCount = 0;

      for (const item of queue) {
        // Génération de l'idempotency_key pour sécuriser l'appel en base de données
        const idempotencyKey = `idemp_${item.orderId}_${item.timestamp}`;

        // Appel de validation avec clé d'idempotence pour éviter les doubles crédits / paiements
        const { data, error } = await supabase.rpc('confirm_delivery_with_idempotency', {
          p_order_number: item.orderId,
          p_signature_svg: item.signatureData || '',
          p_idempotency_key: idempotencyKey,
          p_courier_id: item.courierId,
          p_photo_uri: item.photoUri || ''
        });

        if (!error) {
          successCount++;
        } else {
          // Si le code d'erreur indique que la clé a déjà été traitée, on considère cela comme un succès
          if (error.message.includes('idempotency_key_already_processed') || error.code === '23505') {
            successCount++;
          } else {
            console.error(`Échec de synchronisation de la commande ${item.orderId} :`, error);
          }
        }
      }

      // Vider la file de ce qui a réussi
      if (successCount === queue.length) {
        localStorage.removeItem('novakorax_delivery_offline_queue');
        toast.success(`Synchronisation de ${successCount} courses réussie ! Portefeuilles mis à jour.`);
      } else if (successCount > 0) {
        // Enlever partiellement les réussites
        const currentQueue = DeliveryOfflineManager.getOfflineQueue();
        const remaining = currentQueue.filter(
          (q) => !queue.slice(0, successCount).some((s) => s.orderId === q.orderId)
        );
        localStorage.setItem('novakorax_delivery_offline_queue', JSON.stringify(remaining));
        toast.info(`${successCount} courses synchronisées, ${remaining.length} restants.`);
      }
      
      updateQueueLength();
    } catch (err) {
      console.error("Erreur générale lors de la synchronisation :", err);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {isOnline ? (
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-black uppercase">
          <Wifi size={12} className="animate-pulse" />
          <span>En Ligne</span>
        </span>
      ) : (
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-mono font-black uppercase">
          <WifiOff size={12} className="animate-bounce" />
          <span>Hors-Ligne</span>
        </span>
      )}

      {queueLength > 0 && (
        <button
          onClick={syncQueue}
          disabled={syncing || !isOnline}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-mono font-black border transition-all cursor-pointer ${
            isOnline 
              ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30 animate-pulse'
              : 'bg-white/5 border-white/5 text-slate-400 cursor-not-allowed'
          }`}
          title="Synchroniser les transactions en attente"
        >
          <RefreshCw size={10} className={syncing ? 'animate-spin' : ''} />
          <span>{queueLength} En attente</span>
        </button>
      )}
    </div>
  );
}
