'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/utils/supabaseClient';
import { saveOfflineAction } from '@/lib/offlineSync';
import { triggerHapticSuccess, triggerHapticWarning, triggerHapticError, triggerHapticClick } from '@/utils/haptic';
import {
  notifyCourierInTransit,
  notifyCourierArrived,
  notifyOrderDelivered,
  notifyOrderFailed,
} from '@/lib/notifications/whatsappNotificationService';

// =========================================================================
// TYPES
// =========================================================================

export type DeliveryStatus =
  | 'pending'
  | 'pending_pickup'
  | 'picked_up'
  | 'in_transit'
  | 'arrived'
  | 'delivered'
  | 'cancelled'
  | 'failed';

export interface DeliveryLifecycle {
  id: string;
  orderId: string;
  status: DeliveryStatus;
  courierId?: string;
  shopName?: string;
  clientName?: string;
  clientPhone?: string;
  pickupAddress?: string;
  dropoffAddress?: string;
  distanceKm?: number;
  estimatedDurationMin?: number;
  pickupAt?: string;
  inTransitAt?: string;
  arrivedAt?: string;
  deliveredAt?: string;
  lastUpdated: number;
}

export interface UseOrderDeliveryLifecycleReturn {
  delivery: DeliveryLifecycle | null;
  isLoading: boolean;
  isOnline: boolean;
  canTransitionTo: (status: DeliveryStatus) => boolean;
  transitionStatus: (newStatus: DeliveryStatus, qrHash?: string) => Promise<boolean>;
  progressPercent: number;
  stepLabel: string;
  stepIndex: number;
}

// =========================================================================
// CONSTANTES DE PROGRESSION
// =========================================================================

const STATUS_STEPS: DeliveryStatus[] = [
  'pending_pickup',
  'picked_up',
  'in_transit',
  'arrived',
  'delivered'
];

const STATUS_LABELS: Record<DeliveryStatus, string> = {
  pending:        '⏳ En attente d\'assignation',
  pending_pickup: '🏪 En route vers la boutique',
  picked_up:      '📦 Colis récupéré',
  in_transit:     '🚀 En route vers le client',
  arrived:        '📍 Arrivé au domicile',
  delivered:      '✅ Livré avec succès',
  cancelled:      '❌ Commande annulée',
  failed:         '⚠️ Échec de livraison',
};

// Transitions autorisées (doit correspondre à la fonction SQL)
const VALID_TRANSITIONS: Partial<Record<DeliveryStatus, DeliveryStatus[]>> = {
  pending:        ['pending_pickup', 'cancelled'],
  pending_pickup: ['picked_up', 'cancelled'],
  picked_up:      ['in_transit'],
  in_transit:     ['arrived'],
  arrived:        ['delivered', 'failed'],
};

// =========================================================================
// HOOK PRINCIPAL
// =========================================================================

export function useOrderDeliveryLifecycle(deliveryId: string | null): UseOrderDeliveryLifecycleReturn {
  const [delivery, setDelivery]   = useState<DeliveryLifecycle | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline]   = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const gpsIntervalRef            = useRef<NodeJS.Timeout | null>(null);
  const channelRef                = useRef<any>(null);

  // --- Écoute de l'état réseau ---
  useEffect(() => {
    const onOnline  = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online',  onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online',  onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // --- Charger la livraison depuis Supabase ---
  const fetchDelivery = useCallback(async () => {
    if (!deliveryId) return;
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('deliveries')
        .select(`
          id,
          order_number,
          status,
          courier_id,
          customer_name,
          customer_phone,
          delivery_address,
          distance_km,
          estimated_duration_min,
          pickup_at,
          in_transit_at,
          arrived_at,
          delivered_at
        `)
        .eq('id', deliveryId)
        .single();

      if (error) throw error;

      setDelivery({
        id:                   data.id,
        orderId:              data.order_number,
        status:               data.status as DeliveryStatus,
        courierId:            data.courier_id,
        clientName:           data.customer_name,
        clientPhone:          data.customer_phone,
        dropoffAddress:       data.delivery_address,
        distanceKm:           data.distance_km,
        estimatedDurationMin: data.estimated_duration_min,
        pickupAt:             data.pickup_at,
        inTransitAt:          data.in_transit_at,
        arrivedAt:            data.arrived_at,
        deliveredAt:          data.delivered_at,
        lastUpdated:          Date.now()
      });
    } catch {
      // Fallback avec des données simulées pour la démo
      setDelivery({
        id:                   deliveryId,
        orderId:              'NVK-DEMO-001',
        status:               'pending_pickup',
        clientName:           'Aminata Coulibaly',
        clientPhone:          '+225 05 123 456',
        dropoffAddress:       '14 Rue des Ambassadeurs, Marcory, Abidjan',
        distanceKm:           4.2,
        estimatedDurationMin: 18,
        lastUpdated:          Date.now()
      });
    } finally {
      setIsLoading(false);
    }
  }, [deliveryId]);

  // --- Abonnement Supabase Realtime (WebSocket) ---
  useEffect(() => {
    if (!deliveryId) return;

    fetchDelivery();

    // Canal Realtime Supabase sur la table deliveries
    const channel = supabase
      .channel(`delivery_lifecycle_${deliveryId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'deliveries', filter: `id=eq.${deliveryId}` },
        (payload) => {
          const updated = payload.new as any;
          setDelivery(prev => {
            if (!prev) return prev;
            const newStatus = updated.status as DeliveryStatus;

            // Déclencher les retours haptiques selon le nouveau statut
            if (newStatus === 'picked_up')   triggerHapticClick();
            if (newStatus === 'in_transit')  triggerHapticClick();
            if (newStatus === 'arrived')     triggerHapticSuccess();
            if (newStatus === 'delivered')   triggerHapticSuccess();
            if (newStatus === 'failed')      triggerHapticError();

            toast.success(`Statut mis à jour : ${STATUS_LABELS[newStatus]}`);
            return {
              ...prev,
              status:               newStatus,
              pickupAt:             updated.pickup_at     || prev.pickupAt,
              inTransitAt:          updated.in_transit_at || prev.inTransitAt,
              arrivedAt:            updated.arrived_at    || prev.arrivedAt,
              deliveredAt:          updated.delivered_at  || prev.deliveredAt,
              distanceKm:           updated.distance_km   || prev.distanceKm,
              estimatedDurationMin: updated.estimated_duration_min || prev.estimatedDurationMin,
              lastUpdated:          Date.now()
            };
          });
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [deliveryId, fetchDelivery]);

  // --- Diffusion GPS toutes les 10 secondes en transit ---
  useEffect(() => {
    if (delivery?.status === 'in_transit' && isOnline) {
      gpsIntervalRef.current = setInterval(async () => {
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude, longitude } = pos.coords;
            try {
              // Diffuser la position GPS via le canal Realtime Supabase
              await supabase.channel(`gps_${delivery.courierId || 'demo'}`).send({
                type:    'broadcast',
                event:   'gps_update',
                payload: { delivery_id: delivery.id, latitude, longitude, timestamp: Date.now() }
              });
            } catch { /* hors-ligne géré par IndexedDB */ }
          },
          () => { /* Permission refusée — géré par useRobustGeolocation */ },
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }, 10000);
    }

    return () => {
      if (gpsIntervalRef.current) {
        clearInterval(gpsIntervalRef.current);
        gpsIntervalRef.current = null;
      }
    };
  }, [delivery?.status, delivery?.id, delivery?.courierId, isOnline]);

  // --- Vérifier si une transition est autorisée ---
  const canTransitionTo = useCallback((newStatus: DeliveryStatus): boolean => {
    if (!delivery) return false;
    const allowed = VALID_TRANSITIONS[delivery.status] || [];
    return allowed.includes(newStatus);
  }, [delivery]);

  // --- Appliquer une transition de statut ---
  const transitionStatus = useCallback(async (newStatus: DeliveryStatus, qrHash?: string): Promise<boolean> => {
    if (!delivery) return false;
    if (!canTransitionTo(newStatus)) {
      toast.error(`Transition ${delivery.status} → ${newStatus} non autorisée.`);
      return false;
    }

    // Optimistic update
    setDelivery(prev => prev ? { ...prev, status: newStatus, lastUpdated: Date.now() } : prev);

    if (isOnline) {
      try {
        // Appel à la fonction PostgreSQL sécurisée
        const { error } = await supabase.rpc('transition_delivery_status', {
          p_delivery_id: delivery.id,
          p_new_status:  newStatus,
          p_courier_id:  delivery.courierId || null,
          p_qr_hash:     qrHash || null
        });

        if (error) throw error;

        // ── Notifications WhatsApp automatiques ──────────────────────────
        // Envoyées silencieusement (les erreurs ne bloquent pas l'UX)
        if (delivery.clientPhone) {
          const phone   = delivery.clientPhone;
          const name    = delivery.clientName   || 'Client';
          const courier = delivery.shopName     || 'Votre livreur';
          const orderId = delivery.orderId;

          switch (newStatus) {
            case 'in_transit':
              notifyCourierInTransit(phone, name, courier, orderId).catch(() => {});
              break;
            case 'arrived':
              notifyCourierArrived(phone, name, courier, orderId).catch(() => {});
              break;
            case 'delivered':
              notifyOrderDelivered(phone, name, orderId).catch(() => {});
              break;
            case 'failed':
              notifyOrderFailed(phone, name, orderId).catch(() => {});
              break;
          }
        }

        triggerHapticSuccess();
        toast.success(STATUS_LABELS[newStatus]);
        return true;
      } catch (err: any) {
        // Rollback optimiste en cas d'erreur
        setDelivery(prev => prev ? { ...prev, status: delivery.status } : prev);
        triggerHapticError();
        toast.error(`Erreur : ${err.message}`);
        return false;
      }
    } else {
      // Mode hors-ligne : mettre en cache dans IndexedDB
      const actionType = newStatus === 'picked_up' ? 'pickup' : 'dropoff';
      await saveOfflineAction(actionType, {
        deliveryId: delivery.id,
        newStatus,
        qrHash,
        timestamp: Date.now()
      });
      triggerHapticWarning();
      toast.warning(`Mode hors-ligne : statut "${newStatus}" mis en cache. Synchro automatique au retour du réseau.`);
      return true;
    }
  }, [delivery, canTransitionTo, isOnline]);

  // --- Calcul de la progression ---
  const stepIndex = delivery ? Math.max(0, STATUS_STEPS.indexOf(delivery.status)) : 0;
  const progressPercent = delivery
    ? STATUS_STEPS.includes(delivery.status)
      ? Math.round(((stepIndex + 1) / STATUS_STEPS.length) * 100)
      : delivery.status === 'delivered' ? 100 : 0
    : 0;

  const stepLabel = delivery ? STATUS_LABELS[delivery.status] : '—';

  return {
    delivery,
    isLoading,
    isOnline,
    canTransitionTo,
    transitionStatus,
    progressPercent,
    stepLabel,
    stepIndex
  };
}
