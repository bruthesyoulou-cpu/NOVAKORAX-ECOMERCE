'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Send, X, Loader2, MessageSquare, CheckCheck, Store, Truck, User } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { playMessageAlert } from '@/utils/adminAudioAlerts';
import { triggerHapticClick } from '@/utils/haptic';

// =========================================================================
// TYPES
// =========================================================================
type Participant = 'client' | 'vendor' | 'courier' | 'admin';

interface ChatMessage {
  id: string;
  orderId: string;
  sender: Participant;
  senderName: string;
  content: string;
  createdAt: string;
  isRead: boolean;
}

type InAppDeliveryChatProps = {
  orderId: string;
  currentRole: Participant;
  currentUserName: string;
  isDarkMode?: boolean;
  onClose?: () => void;
};

// =========================================================================
// UTILS
// =========================================================================
const ROLE_ICON: Record<Participant, React.ElementType> = {
  client:  User,
  vendor:  Store,
  courier: Truck,
  admin:   MessageSquare,
};

const ROLE_LABEL: Record<Participant, string> = {
  client:  'Client',
  vendor:  'Vendeur',
  courier: 'Coursier',
  admin:   'Admin',
};

const ROLE_COLOR: Record<Participant, string> = {
  client:  'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  vendor:  'bg-purple-500/20 text-purple-300 border-purple-500/30',
  courier: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  admin:   'bg-orange-500/20 text-orange-300 border-orange-500/30',
};

// =========================================================================
// COMPOSANT PRINCIPAL
// =========================================================================
export default function InAppDeliveryChat({
  orderId,
  currentRole,
  currentUserName,
  isDarkMode = true,
  onClose
}: InAppDeliveryChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [sending, setSending]   = useState(false);
  const [unread, setUnread]     = useState(0);
  const bottomRef               = useRef<HTMLDivElement>(null);

  // --- Chargement initial des messages ---
  useEffect(() => {
    loadMessages();
    subscribeToMessages();
    return () => { supabase.removeAllChannels(); };
  }, [orderId]);

  // --- Auto-scroll vers le bas ---
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('delivery_messages')
        .select('*')
        .eq('order_id', orderId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const mapped: ChatMessage[] = (data || []).map((m: any) => ({
        id:          m.id,
        orderId:     m.order_id,
        sender:      m.sender as Participant,
        senderName:  m.sender_name,
        content:     m.content,
        createdAt:   m.created_at,
        isRead:      m.is_read
      }));
      setMessages(mapped);
    } catch {
      // Données de démo si la table n'existe pas encore
      setMessages([
        {
          id: 'demo-1', orderId, sender: 'vendor', senderName: 'Boutique NovaK',
          content: 'Bonjour ! Votre commande est prête et emballée. Le livreur arrive dans ~15 minutes.',
          createdAt: new Date(Date.now() - 600000).toISOString(), isRead: true
        },
        {
          id: 'demo-2', orderId, sender: 'courier', senderName: 'Moussa D.',
          content: "Je suis en route ! J'arriverai dans 10 minutes environ. Préparez votre code de confirmation. 🚀",
          createdAt: new Date(Date.now() - 120000).toISOString(), isRead: true
        },
        {
          id: 'demo-3', orderId, sender: 'client', senderName: 'Aminata C.',
          content: "Parfait, merci ! Le digicode de l'immeuble est 4582 puis appuyez sur C.",
          createdAt: new Date(Date.now() - 60000).toISOString(), isRead: false
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // --- Abonnement Supabase Realtime ---
  const subscribeToMessages = () => {
    supabase
      .channel(`chat_${orderId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'delivery_messages', filter: `order_id=eq.${orderId}` },
        (payload) => {
          const m = payload.new as any;
          const newMsg: ChatMessage = {
            id:         m.id,
            orderId:    m.order_id,
            sender:     m.sender,
            senderName: m.sender_name,
            content:    m.content,
            createdAt:  m.created_at,
            isRead:     false
          };

          setMessages(prev => {
            // Éviter les doublons (message que nous venons d'envoyer)
            if (prev.find(p => p.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });

          // Notification sonore et haptic si ce n'est pas nous qui avons envoyé
          if (m.sender !== currentRole) {
            playMessageAlert();
            triggerHapticClick();
            setUnread(u => u + 1);
            toast(`💬 ${m.sender_name} : ${m.content.substring(0, 60)}${m.content.length > 60 ? '...' : ''}`, {
              duration: 4000
            });
          }
        }
      )
      .subscribe();
  };

  // --- Envoi d'un message ---
  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;

    setSending(true);
    triggerHapticClick();

    // Optimistic update
    const optimisticId = `temp_${Date.now()}`;
    const optimistic: ChatMessage = {
      id:          optimisticId,
      orderId,
      sender:      currentRole,
      senderName:  currentUserName,
      content:     text,
      createdAt:   new Date().toISOString(),
      isRead:      true
    };
    setMessages(prev => [...prev, optimistic]);
    setInput('');

    try {
      const { data, error } = await supabase
        .from('delivery_messages')
        .insert({
          order_id:    orderId,
          sender:      currentRole,
          sender_name: currentUserName,
          content:     text,
          is_read:     false
        })
        .select()
        .single();

      if (error) throw error;

      // Remplacer le message optimiste par le vrai
      setMessages(prev => prev.map(m => m.id === optimisticId ? {
        ...m, id: data.id
      } : m));
    } catch {
      // En mode démo, le message optimiste reste affiché
    } finally {
      setSending(false);
    }
  };

  const formatTime = (iso: string) => {
    return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const isOwnMessage = (msg: ChatMessage) => msg.sender === currentRole;

  return (
    <div className="flex flex-col h-full max-h-[600px] rounded-3xl overflow-hidden bg-[#040F27] border border-white/10 shadow-2xl">

      {/* EN-TÊTE */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#0A1F44] border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <MessageSquare size={16} className="text-[#00E5FF]" />
          <div>
            <h3 className="text-[11px] font-black text-white uppercase tracking-wider">Chat Commande #{orderId}</h3>
            <p className="text-[9px] text-slate-400 font-mono">Client · Vendeur · Coursier</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unread > 0 && (
            <span
              onClick={() => setUnread(0)}
              className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[9px] font-black cursor-pointer"
            >
              {unread}
            </span>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white cursor-pointer transition-all"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* LISTE DES MESSAGES */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 size={20} className="animate-spin text-cyan-400" />
          </div>
        ) : (
          messages.map(msg => {
            const isOwn = isOwnMessage(msg);
            const RoleIcon = ROLE_ICON[msg.sender];
            return (
              <div key={msg.id} className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar rôle */}
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 border text-[10px] font-bold ${ROLE_COLOR[msg.sender]}`}>
                  <RoleIcon size={13} />
                </div>

                {/* Bulle de message */}
                <div className={`max-w-[78%] space-y-0.5 ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                  {!isOwn && (
                    <span className="text-[8px] text-slate-400 font-mono px-1">
                      {msg.senderName} · {ROLE_LABEL[msg.sender]}
                    </span>
                  )}
                  <div className={`px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                    isOwn
                      ? 'bg-[#00E5FF] text-slate-950 font-medium rounded-br-sm'
                      : 'bg-white/10 text-white border border-white/10 rounded-bl-sm'
                  }`}>
                    {msg.content}
                  </div>
                  <div className={`flex items-center gap-1 px-1 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                    <span className="text-[7px] text-slate-500 font-mono">{formatTime(msg.createdAt)}</span>
                    {isOwn && <CheckCheck size={9} className={msg.isRead ? 'text-cyan-400' : 'text-slate-500'} />}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* SUGGESTIONS RAPIDES */}
      <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto">
        {[
          currentRole === 'courier' ? "J'arrive dans 5 min 🚀" : null,
          currentRole === 'courier' ? 'Digicode de l\'immeuble ?' : null,
          currentRole === 'client'  ? 'Merci, à toute à l\'heure !' : null,
          currentRole === 'client'  ? 'Appuyez sur le code 4B' : null,
          currentRole === 'vendor'  ? 'Colis prêt et emballé ✅' : null,
        ].filter(Boolean).map(s => (
          <button
            key={s}
            onClick={() => setInput(s!)}
            className="flex-shrink-0 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] text-slate-300 hover:bg-white/10 cursor-pointer transition-all whitespace-nowrap"
          >
            {s}
          </button>
        ))}
      </div>

      {/* ZONE DE SAISIE */}
      <div className="px-3 pb-3">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Écrivez un message..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-3 py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 font-bold disabled:opacity-50 cursor-pointer hover:opacity-90 transition-all flex items-center"
          >
            {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
          </button>
        </form>
      </div>
    </div>
  );
}
