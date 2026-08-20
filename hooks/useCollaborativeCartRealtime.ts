import { useState, useEffect, useRef } from 'react';
import { RealtimeSocketPool } from '@/utils/realtimePool';
import { RealtimeChannel } from '@supabase/supabase-js';
import { toast } from 'sonner';

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  added_by: string;
  storeOrigin: string;
  category?: string;
  solidaire?: boolean;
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
  const itemsRef = useRef<CartItem[]>([]);
  const isLockedRef = useRef<boolean>(false);

  // Synchroniser les Refs pour les callbacks temps réel
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    isLockedRef.current = isLocked;
  }, [isLocked]);

  useEffect(() => {
    if (!sessionCode) {
      setItems([]);
      setMembers([]);
      setIsLocked(false);
      return;
    }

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

    // 2. ÉCOUTE DES MUTATIONS D'ARTICLES EN TEMPS RÉEL (Ajout / Modification / Suppression)
    channel.on('broadcast', { event: 'cart_update' }, (payload: any) => {
      const { updatedItems, modifiedBy, action } = payload.payload;
      setItems(updatedItems);
      if (action !== 'synchro') {
        toast.info(`🛒 Panier mis à jour par ${modifiedBy} (${action})`);
      }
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

    // 4. ÉCOUTE DE REQUÊTE DE DÉMARRAGE / SYNCHRONISATION (Nouveaux arrivants)
    channel.on('broadcast', { event: 'cart_request' }, () => {
      // Si nous avons des articles, nous diffusons l'état du panier pour synchroniser le nouveau venu.
      if (itemsRef.current.length > 0) {
        channel.send({
          type: 'broadcast',
          event: 'cart_update',
          payload: {
            updatedItems: itemsRef.current,
            modifiedBy: currentUser.name,
            action: 'synchro'
          }
        });
      }
    });

    // 5. CONNEXION ET ENREGISTREMENT DE PRÉSENCE
    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        // Tracker la présence du client connecté
        await channel.track({
          user_id: currentUser.id,
          name: currentUser.name,
          online_at: new Date().toISOString()
        });

        // Demander le panier actuel aux membres déjà présents
        channel.send({
          type: 'broadcast',
          event: 'cart_request',
          payload: {}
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
   * Diffuse la mise à jour des articles
   */
  const broadcastCartUpdate = (newItems: CartItem[], action: string) => {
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
   * Ajoute un article dans le panier collaboratif.
   */
  const addItem = (product: Omit<CartItem, 'quantity' | 'added_by'>, quantity: number = 1) => {
    if (isLockedRef.current) {
      toast.error("Impossible de modifier le panier : Session gelée au checkout.");
      return;
    }

    let updated: CartItem[];
    const existingIndex = itemsRef.current.findIndex(item => item.id === product.id);

    if (existingIndex > -1) {
      updated = itemsRef.current.map((item, idx) => 
        idx === existingIndex 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      updated = [
        ...itemsRef.current,
        {
          ...product,
          quantity,
          added_by: currentUser.name
        }
      ];
    }

    setItems(updated);
    broadcastCartUpdate(updated, `ajout de ${product.name}`);
  };

  /**
   * Modifie la quantité d'un article.
   */
  const updateItemQuantity = (productId: string, quantity: number) => {
    if (isLockedRef.current) {
      toast.error("Impossible de modifier le panier : Session gelée au checkout.");
      return;
    }

    if (quantity <= 0) {
      removeItem(productId);
      return;
    }

    const updated = itemsRef.current.map(item =>
      item.id === productId ? { ...item, quantity } : item
    );

    const targetItem = itemsRef.current.find(item => item.id === productId);
    const itemName = targetItem ? targetItem.name : "un article";

    setItems(updated);
    broadcastCartUpdate(updated, `modification quantité de ${itemName}`);
  };

  /**
   * Supprime un article du panier.
   */
  const removeItem = (productId: string) => {
    if (isLockedRef.current) {
      toast.error("Impossible de modifier le panier : Session gelée au checkout.");
      return;
    }

    const targetItem = itemsRef.current.find(item => item.id === productId);
    const itemName = targetItem ? targetItem.name : "un article";
    const updated = itemsRef.current.filter(item => item.id !== productId);

    setItems(updated);
    broadcastCartUpdate(updated, `retrait de ${itemName}`);
  };

  /**
   * Vide le panier collaboratif.
   */
  const clearCart = () => {
    if (isLockedRef.current) {
      toast.error("Impossible de modifier le panier : Session gelée au checkout.");
      return;
    }

    setItems([]);
    broadcastCartUpdate([], "panier vidé");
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
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
    setSessionLock
  };
}
