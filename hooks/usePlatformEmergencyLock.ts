import { useState, useEffect } from 'react';
import { RealtimeSocketPool } from '@/utils/realtimePool';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

/**
 * 🚨 HOOK DE BLOCAGE DE SÉCURITÉ DE LA PLATEFORME (Emergency Kill Switch)
 * Utilise une architecture hybride (chargement initial, écoute en direct de la DB et Broadcast)
 * pour figer instantanément le client dès qu'un signal de verrouillage d'urgence est émis par l'admin.
 */
export function usePlatformEmergencyLock() {
  const [isEmergencyLocked, setIsEmergencyLocked] = useState<boolean>(false);

  useEffect(() => {
    // 1. Récupération de l'état initial depuis la base de données
    const fetchInitialState = async () => {
      try {
        const { data, error } = await supabase
          .from('platform_system_state')
          .select('emergency_lock')
          .eq('id', 1)
          .single();
        
        if (!error && data) {
          setIsEmergencyLocked(data.emergency_lock);
        }
      } catch (err) {
        console.error("🚨 [EmergencyLock] Impossible de charger l'état initial de la plateforme", err);
      }
    };

    fetchInitialState();

    // 2. Acquérir le canal de diffusion système en mémoire vive
    const channel = RealtimeSocketPool.acquireChannel('system:emergency_lock');

    // 3. Écouter l'événement d'urgence broadcasté par le Super Hub Admin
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
      // 4. Écouter également les changements sur la table de statut dans la DB pour la persistance
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'platform_system_state',
        filter: 'id=eq.1'
      }, (payload: any) => {
        const locked = payload.new?.emergency_lock ?? false;
        setIsEmergencyLocked(locked);
        
        if (locked) {
          toast.error("🚨 VERROUILLAGE D'URGENCE (DB) : La plateforme a été figée.");
        } else {
          toast.success("🔓 Sécurité rétablie (DB) : La plateforme est à nouveau accessible.");
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log("🚨 [EmergencyLock] Écouteur de broadcast et DB de sécurité actif.");
        }
      });

    return () => {
      // Relâcher le canal proprement
      RealtimeSocketPool.releaseChannel('system:emergency_lock');
    };
  }, []);

  return { isEmergencyLocked };
}
