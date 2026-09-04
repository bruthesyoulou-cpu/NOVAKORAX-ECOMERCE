'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { SupportTicket, SupportMessage } from './types';
import { toast } from 'sonner';
import { Send, Bot, Image as ImageIcon } from 'lucide-react';

export default function LiveChatSupport({ ticket }: { ticket: SupportTicket }) {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('support_ticket_messages')
        .select('*')
        .eq('ticket_id', ticket.id)
        .order('created_at', { ascending: true });
        
      if (!error && data) {
        setMessages(data as SupportMessage[]);
      }
    } catch (err) {}
  };

  useEffect(() => {
    let isMounted = true;
    fetchMessages();

    const channel = supabase.channel(`ticket_${ticket.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'support_ticket_messages', filter: `ticket_id=eq.${ticket.id}` }, (payload) => {
        if (isMounted) {
          setMessages(prev => [...prev, payload.new as SupportMessage]);
          scrollToBottom();
        }
      })
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [ticket.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const handleInsertReply = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setInput(prev => (prev ? prev + ' ' : '') + customEvent.detail);
      }
    };
    window.addEventListener('insert-smart-reply', handleInsertReply);
    return () => window.removeEventListener('insert-smart-reply', handleInsertReply);
  }, []);

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = customText || input;
    if (!textToSend.trim()) return;

    setIsSending(true);
    try {
      const newMsg = {
        ticket_id: ticket.id,
        sender_role: 'agent',
        content: textToSend,
      };
      
      const { error } = await supabase.from('support_ticket_messages').insert(newMsg);
      if (!error) {
        setInput('');
      } else {
        toast.error("Erreur d'envoi");
      }
    } catch (err) {
      toast.error("Erreur système");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#030B1C]">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold">{ticket.subject}</h2>
          <p className="text-xs text-slate-400">Ticket #{ticket.id.substring(0,8)} • Client: {ticket.user_name}</p>
        </div>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender_role === 'agent' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] p-3 rounded-2xl ${
              msg.sender_role === 'agent' 
                ? 'bg-gradient-to-br from-[#00E5FF] to-[#00B4D8] text-slate-900 rounded-br-sm'
                : msg.sender_role === 'ai' 
                ? 'bg-purple-500/20 text-purple-100 border border-purple-500/30 rounded-bl-sm'
                : 'bg-white/10 text-white rounded-bl-sm border border-white/5'
            }`}>
              {msg.sender_role === 'ai' && <div className="text-[10px] font-bold text-purple-300 mb-1 flex items-center gap-1"><Bot size={10} /> KATH</div>}
              {msg.sender_role === 'client' && <div className="text-[10px] text-slate-400 mb-1">{ticket.user_name}</div>}
              
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              
              {msg.media_url && (
                <img src={msg.media_url} alt="PJ" className="mt-2 max-w-full rounded-lg border border-white/10" />
              )}
              
              <div className={`text-[9px] mt-1 text-right ${msg.sender_role === 'agent' ? 'text-slate-800' : 'text-slate-500'}`}>
                {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#0A1F44] border-t border-white/10">
        <form onSubmit={(e) => handleSend(e)} className="flex gap-2">
          <button type="button" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-all">
            <ImageIcon size={18} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Répondre au client..."
            className="flex-1 px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-sm text-white focus:outline-none focus:border-[#00E5FF] transition-all"
          />
          <button 
            type="submit" 
            disabled={isSending || !input.trim()}
            className="px-5 py-3 rounded-xl bg-[#00E5FF] text-slate-900 hover:bg-[#00B4D8] font-black uppercase tracking-wider text-xs flex items-center gap-2 disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)]"
          >
            <Send size={16} /> Envoyer
          </button>
        </form>
      </div>
    </div>
  );
}
