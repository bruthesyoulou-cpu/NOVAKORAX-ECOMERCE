import { useState, useEffect } from 'react';
import { RealtimeSocketPool } from '@/utils/realtimePool';
import { toast } from 'sonner';

export type LiveDonationEvent = {
  id: string;
  name: string;
  amount: number;
  project: string;
  timestamp: string;
};

/**
 * 📡 HOOK D'ÉCOUTE DES DONS SOLIDARES FHT EN DIRECT (Broadcast)
 * Écoute le canal de diffusion en direct (sans charge SQL) pour alimenter
 * la barre d'impact du Live Shopping ou les notifications globales solidaires.
 */
export function useFHTLiveImpact() {
  const [liveDonations, setLiveDonations] = useState<LiveDonationEvent[]>([]);

  useEffect(() => {
    // Acquérir le canal de diffusion des dons FHT
    const channel = RealtimeSocketPool.acquireChannel('fht_donations:impact');

    // Écouter l'événement d'émission de don en direct
    channel
      .on('broadcast', { event: 'new_donation' }, (payload: any) => {
        const newEvent: LiveDonationEvent = {
          id: payload.payload.id || Math.random().toString(),
          name: payload.payload.name || 'Donateur Anonyme',
          amount: payload.payload.amount || 0,
          project: payload.payload.project || 'Fondation FHT',
          timestamp: new Date().toISOString()
        };

        setLiveDonations((prev) => [newEvent, ...prev.slice(0, 19)]); // Garder les 20 derniers événements
        toast.success(`✨ Impact Solidaire : ${newEvent.name} a fait un don de ${newEvent.amount.toLocaleString()} FCFA pour "${newEvent.project}" !`);
      })
      .subscribe();

    return () => {
      // Relâcher proprement
      RealtimeSocketPool.releaseChannel('fht_donations:impact');
    };
  }, []);

  return { liveDonations };
}
