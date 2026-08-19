import { useState, useEffect, useRef } from 'react';
import { RealtimeSocketPool } from '@/utils/realtimePool';
import { RealtimeChannel } from '@supabase/supabase-js';
import { toast } from 'sonner';

export type CartItem = {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  added_by: string;
};

export type MemberPresence = {
  user_id: string;
  name: string;
  online_at: string;
};

/**
 * 👥 HOOK DE PANIER COLLABORATIF EN TEMPS RÉEL (Presence API & Broadcast)
 * Synchronise les articles et les utilisateurs connectés à la session du panier partagé,
 * en mémoire vive via Supabase Presence et Phoenix Broadcast, sans charge sur le WAL PostgreSQL.
 */
export function useCollaborativeCartRealtime(sessionCode: string, currentUser: { id: string; name: string }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [members, setMembers] = useState<MemberPresence[]>([]);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!sessionCode) return;

    const channelName = `collaborative_cart:${sessionCode}`;
    const channel = RealtimeSocketPool.acquireChannel(channelName);
    channelRef.current = channel;

    // 1. GESTION DE LA PRÉSENCE MULTI-UTILISATEURS (Qui est connecté au panier ?)
    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState<MemberPresence>();
      const parsedMembers: MemberPresence[] = [];
      
      Object.keys(state).forEach((key) => {
        state[key].forEach((pres) => {
          parsedMembers.push(pres);
        });
      });

      // Dédoublonnage des membres en ligne par ID
      const uniqueMembers = parsedMembers.reduce((acc: MemberPresence[], current) => {
        if (!acc.some(item => item.user_id === current.user_id)) {
          acc.push(current);
        }
        return acc;
      }, []);

      setMembers(uniqueMembers);
    });

    // 2. ÉCOUTE DES MUTATIONS D'ARTICLES EN TEMPS RÉEL (Ajout / Suppression)
    channel.on('broadcast', { event: 'cart_update' }, (payload: any) => {
      const { updatedItems, modifiedBy, action } = payload.payload;
      setItems(updatedItems);
      toast.info(`🛒 Panier mis à jour par ${modifiedBy} (${action})`);
    });

    // 3. ÉCOUTE DE VERROUILLAGE/GEL DU PANIER
    channel.on('broadcast', { event: 'cart_lock' }, (payload: any) => {
      const locked = payload.payload?.locked ?? false;
      setIsLocked(locked);
      if (locked) {
        toast.warning("🔒 Le panier collaboratif a été gelé pour finalisation de la commande.");
      } else {
        toast.success("🔓 Le panier a été déverrouillé.");
      }
    });

    // 4. CONNEXION ET ENREGISTREMENT DE PRÉSENCE
    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        // Tracker la présence du client connecté
        await channel.track({
          user_id: currentUser.id,
          name: currentUser.name,
          online_at: new Date().toISOString()
        });
      }
    });

    return () => {
      // Nettoyage et déconnexion de présence
      channel.untrack().then(() => {
        RealtimeSocketPool.releaseChannel(channelName);
      });
      channelRef.current = null;
    };
  }, [sessionCode, currentUser.id, currentUser.name]);

  /**
   * Ajoute ou met à jour la quantité d'un produit dans le panier collaboratif en mémoire
   * et diffuse le changement instantanément à tous les autres co-acheteurs.
   */
  const updateCartItems = (newItems: CartItem[], action: string) => {
    if (isLocked) {
      toast.error("Impossible de modifier le panier : Session gelée au checkout.");
      return;
    }

    setItems(newItems);

    // Diffuser la modification en mémoire à tous les participants connectés
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'cart_update',
        payload: {
          updatedItems: newItems,
          modifiedBy: currentUser.name,
          action
        }
      });
    }
  };

  /**
   * Gèle la session pour verrouiller les modifications (réservé à l'hôte)
   */
  const setSessionLock = (locked: boolean) => {
    setIsLocked(locked);

    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'cart_lock',
        payload: { locked }
      });
    }
  };

  return {
    items,
    members,
    isLocked,
    updateCartItems,
    setSessionLock
  };
}
