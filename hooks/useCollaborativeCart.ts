'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { playAppSound, triggerHaptic } from '@/lib/hardware/deviceBridge';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image?: string;
  size?: string;
  color?: string;
  quantity: number;
  addedBy: string;
  addedAt: string;
}

export interface CartParticipant {
  id: string;
  name: string;
  isHost: boolean;
  joinedAt: string;
}

export interface CollaborativeCartState {
  sessionCode: string;
  title: string;
  items: CartItem[];
  participants: CartParticipant[];
  status: 'ACTIVE' | 'LOCKED' | 'PAID' | 'EXPIRED';
  discountPercentage: number;
  totalAmount: number;
  finalAmount: number;
  fhtRoyalty: number;
  isHost: boolean;
  isConnected: boolean;
}

const STORAGE_SESSION_KEY = 'novakorax_collab_cart_session';

export function useCollaborativeCart(currentUserName: string = 'Moi') {
  const [cartState, setCartState] = useState<CollaborativeCartState>({
    sessionCode: '',
    title: 'Panier Collaboratif Novakorax',
    items: [],
    participants: [],
    status: 'ACTIVE',
    discountPercentage: 15.0,
    totalAmount: 0,
    finalAmount: 0,
    fhtRoyalty: 0,
    isHost: true,
    isConnected: false,
  });

  const channelRef = useRef<any>(null);

  // Calcul des montants avec réduction groupée -15%
  const computeAmounts = (items: CartItem[], participants: CartParticipant[]) => {
    const rawTotal = items.reduce((acc, it) => acc + it.price * it.quantity, 0);
    const hasGroupDiscount = participants.length >= 2 || items.length >= 2;
    const discountRate = hasGroupDiscount ? 0.15 : 0;
    const finalAmount = Math.round(rawTotal * (1 - discountRate));
    const fhtRoyalty = Math.round(finalAmount * 0.03); // 3% contribution FHT

    return { rawTotal, finalAmount, fhtRoyalty, hasGroupDiscount };
  };

  // 1. Synchronisation avec le canal Supabase Realtime
  const setupRealtimeChannel = useCallback((sessionCode: string, userName: string) => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    const channel = supabase.channel(`collab_cart_${sessionCode}`, {
      config: { broadcast: { self: false }, presence: { key: userName } }
    });

    channel
      .on('broadcast', { event: 'cart_update' }, ({ payload }) => {
        if (payload && payload.items) {
          const { rawTotal, finalAmount, fhtRoyalty } = computeAmounts(payload.items, payload.participants || []);
          setCartState(prev => ({
            ...prev,
            items: payload.items,
            participants: payload.participants || prev.participants,
            totalAmount: rawTotal,
            finalAmount,
            fhtRoyalty,
          }));
          triggerHaptic('light');
          playAppSound('click', 0.15);
          toast.info(`🛒 Panier mis à jour par ${payload.updatedBy || 'un participant'}`);
        }
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const activeUsers: CartParticipant[] = Object.keys(state).map((key, idx) => ({
          id: `user-${idx}`,
          name: key,
          isHost: idx === 0,
          joinedAt: new Date().toLocaleTimeString('fr-FR'),
        }));
        
        setCartState(prev => {
          const { rawTotal, finalAmount, fhtRoyalty } = computeAmounts(prev.items, activeUsers);
          return {
            ...prev,
            participants: activeUsers.length > 0 ? activeUsers : prev.participants,
            totalAmount: rawTotal,
            finalAmount,
            fhtRoyalty,
          };
        });
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          channel.track({ online_at: new Date().toISOString() });
          setCartState(prev => ({ ...prev, isConnected: true }));
        }
      });

    channelRef.current = channel;
  }, []);

  // 2. Création d'une nouvelle session de panier partagé
  const createCartSession = useCallback(async (title: string = 'Panier Collaboratif & Achats Groupés') => {
    const code = 'CART-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    const initialParticipants: CartParticipant[] = [
      { id: 'host-1', name: currentUserName, isHost: true, joinedAt: 'En direct' }
    ];

    try {
      await supabase.from('collaborative_carts').insert([{
        session_code: code,
        title,
        items: [],
        participants: initialParticipants,
        status: 'ACTIVE',
        discount_percentage: 15.0,
      }]);
    } catch (_) {}

    localStorage.setItem(STORAGE_SESSION_KEY, code);
    setCartState(prev => ({
      ...prev,
      sessionCode: code,
      title,
      items: [],
      participants: initialParticipants,
      isHost: true,
      isConnected: true,
    }));

    setupRealtimeChannel(code, currentUserName);
    triggerHaptic('success');
    playAppSound('scan_success', 0.25);
    toast.success(`Session créée : Code ${code}`);
    return code;
  }, [currentUserName, setupRealtimeChannel]);

  // 3. Rejoindre une session existante
  const joinCartSession = useCallback(async (sessionCode: string) => {
    const code = sessionCode.trim().toUpperCase();
    if (!code) return false;

    let existingItems: CartItem[] = [];
    let existingTitle = 'Panier Partagé Novakorax';

    try {
      const { data } = await supabase
        .from('collaborative_carts')
        .select('*')
        .eq('session_code', code)
        .single();

      if (data) {
        existingItems = data.items || [];
        existingTitle = data.title || existingTitle;
      }
    } catch (_) {}

    const participants: CartParticipant[] = [
      { id: 'part-1', name: currentUserName, isHost: false, joinedAt: 'En direct' }
    ];

    const { rawTotal, finalAmount, fhtRoyalty } = computeAmounts(existingItems, participants);

    setCartState({
      sessionCode: code,
      title: existingTitle,
      items: existingItems,
      participants,
      status: 'ACTIVE',
      discountPercentage: 15.0,
      totalAmount: rawTotal,
      finalAmount,
      fhtRoyalty,
      isHost: false,
      isConnected: true,
    });

    localStorage.setItem(STORAGE_SESSION_KEY, code);
    setupRealtimeChannel(code, currentUserName);
    triggerHaptic('success');
    playAppSound('scan_success', 0.25);
    toast.success(`Connecté au Panier Partagé [${code}] (-15% Réduction active)`);
    return true;
  }, [currentUserName, setupRealtimeChannel]);

  // 4. Ajouter un article au panier partagé
  const addItem = useCallback((product: { id: string; name: string; price: number; image?: string; size?: string; color?: string }) => {
    setCartState(prev => {
      const existingIdx = prev.items.findIndex(it => it.id === product.id && it.size === product.size);
      let updatedItems: CartItem[];

      if (existingIdx >= 0) {
        updatedItems = prev.items.map((it, idx) => 
          idx === existingIdx ? { ...it, quantity: it.quantity + 1 } : it
        );
      } else {
        const newItem: CartItem = {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size: product.size || 'M',
          color: product.color || 'Standard',
          quantity: 1,
          addedBy: currentUserName,
          addedAt: new Date().toLocaleTimeString('fr-FR'),
        };
        updatedItems = [...prev.items, newItem];
      }

      const { rawTotal, finalAmount, fhtRoyalty } = computeAmounts(updatedItems, prev.participants);

      // Diffusion WebSocket
      if (channelRef.current) {
        channelRef.current.send({
          type: 'broadcast',
          event: 'cart_update',
          payload: { items: updatedItems, participants: prev.participants, updatedBy: currentUserName },
        });
      }

      // Synchro DB
      if (prev.sessionCode) {
        supabase
          .from('collaborative_carts')
          .update({ items: updatedItems, total_amount: finalAmount })
          .eq('session_code', prev.sessionCode)
          .then();
      }

      return {
        ...prev,
        items: updatedItems,
        totalAmount: rawTotal,
        finalAmount,
        fhtRoyalty,
      };
    });

    triggerHaptic('success');
    playAppSound('click', 0.2);
    toast.success(`Ajouté au Panier Collaboratif : ${product.name}`);
  }, [currentUserName]);

  // 5. Supprimer un article
  const removeItem = useCallback((itemId: string) => {
    setCartState(prev => {
      const updatedItems = prev.items.filter(it => it.id !== itemId);
      const { rawTotal, finalAmount, fhtRoyalty } = computeAmounts(updatedItems, prev.participants);

      if (channelRef.current) {
        channelRef.current.send({
          type: 'broadcast',
          event: 'cart_update',
          payload: { items: updatedItems, participants: prev.participants, updatedBy: currentUserName },
        });
      }

      if (prev.sessionCode) {
        supabase
          .from('collaborative_carts')
          .update({ items: updatedItems, total_amount: finalAmount })
          .eq('session_code', prev.sessionCode)
          .then();
      }

      return {
        ...prev,
        items: updatedItems,
        totalAmount: rawTotal,
        finalAmount,
        fhtRoyalty,
      };
    });
    triggerHaptic('light');
  }, [currentUserName]);

  // 6. Quitter la session
  const leaveCartSession = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    localStorage.removeItem(STORAGE_SESSION_KEY);
    setCartState(prev => ({
      ...prev,
      sessionCode: '',
      items: [],
      participants: [],
      isConnected: false,
    }));
    toast.info("Session de panier partagé quittée.");
  }, []);

  return {
    cartState,
    createCartSession,
    joinCartSession,
    addItem,
    removeItem,
    leaveCartSession,
  };
}

export default useCollaborativeCart;
