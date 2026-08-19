import { useState, useEffect } from 'react';
import { RealtimeSocketPool } from '@/utils/realtimePool';
import { toast } from 'sonner';

/**
 * 🚨 HOOK DE BLOCAGE DE SÉCURITÉ DE LA PLATEFORME (Emergency Kill Switch)
 * Utilise les canaux Broadcast en mémoire vive (sans charge SQL) pour figer instantanément
 * le client dès qu'un signal de verrouillage d'urgence est émis par l'admin.
 */
export function usePlatformEmergencyLock() {
  const [isEmergencyLocked, setIsEmergencyLocked] = useState<boolean>(false);

  useEffect(() => {
    // Acquérir le canal de diffusion système en mémoire
    const channel = RealtimeSocketPool.acquireChannel('system:emergency_lock');

    // Écouter l'événement d'urgence broadcasté par le Super Hub Admin
    channel
      .on('broadcast', { event: 'lock_trigger' }, (payload: any) => {
        const locked = payload.payload?.locked ?? false;
        setIsEmergencyLocked(locked);
        
        if (locked) {
          toast.error("🚨 VERROUILLAGE D'URGENCE : L'application a été figée par la sécurité Novakorax.");
        } else {
          toast.success("🔓 Sécurité rétablie. L'application est de nouveau accessible.");
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log("🚨 [EmergencyLock] Écouteur de broadcast de sécurité actif.");
        }
      });

    return () => {
      // Relâcher le canal proprement
      RealtimeSocketPool.releaseChannel('system:emergency_lock');
    };
  }, []);

  return { isEmergencyLocked };
}
