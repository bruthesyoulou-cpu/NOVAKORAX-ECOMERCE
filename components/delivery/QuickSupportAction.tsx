'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot, Loader2 } from 'lucide-react';
import { triggerHapticClick, triggerHapticSuccess } from '@/utils/haptic';
import { toast } from 'sonner';

export default function QuickSupportAction() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ sender: 'user' | 'assistant'; text: string; time: string }[]>([
    { sender: 'assistant', text: "Salut ! Je suis KATH, ton assistante Novakorax Delivery. Une question sur une adresse, un colis ou une consigne ?", time: '12:00' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    triggerHapticClick();
    const userMsg = input.trim();
    setInput('');
    
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { sender: 'user', text: userMsg, time }]);
    setLoading(true);

    try {
      // Appel du dispatcher IA master
      const res = await fetch('/api/ai/master-dispatcher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          currentAgent: 'master_router'
        })
      });

      if (!res.ok) throw new Error("Erreur de communication avec l'IA.");

      const data = await res.json();
      
      triggerHapticSuccess();
      setMessages(prev => [...prev, {
        sender: 'assistant',
        text: data.message || "Je ne parviens pas à analyser votre demande. Assurez-vous d'avoir configuré vos clés API.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err: any) {
      console.error(err);
      // Simulation locale en cas d'erreur de clé/connexion
      setTimeout(() => {
        setMessages(prev => [...prev, {
          sender: 'assistant',
          text: `[Simulation KATH] : J'ai bien reçu votre message : "${userMsg}". Suite à une déconnexion, je vous suggère de suivre le tracé GPS de votre carte de tournée.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Bouton Bulle Flottante */}
      <div className="fixed bottom-16 right-3 z-45 sm:bottom-4 sm:right-4">
        <button
          onClick={() => { triggerHapticClick(); setIsOpen(!isOpen); }}
          className="w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 border border-cyan-400/40 text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-transform cursor-pointer"
          title="Assistance IA KATH"
        >
          <Bot size={22} className="animate-pulse" />
        </button>
      </div>

      {/* Fenêtre de Chat d'Assistance */}
      {isOpen && (
        <div className="fixed bottom-32 right-3 left-3 sm:left-auto sm:right-4 sm:w-80 h-[380px] bg-[#0A1F44]/95 border border-cyan-500/40 rounded-3xl shadow-[0_0_30px_rgba(0,229,255,0.2)] flex flex-col overflow-hidden z-50 backdrop-blur-xl animate-fadeIn">
          {/* En-tête */}
          <div className="p-3.5 border-b border-white/10 bg-black/30 flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400">
              <Bot size={18} />
              <div className="text-xs font-black uppercase tracking-wider">Assistant IA KATH</div>
            </div>
            <button
              onClick={() => { triggerHapticClick(); setIsOpen(false); }}
              className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          {/* Corps des messages */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-[11px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-cyan-500 text-slate-950 font-medium rounded-br-sm'
                      : 'bg-white/10 text-slate-100 rounded-bl-sm border border-white/5'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[8px] text-slate-500 font-mono mt-0.5 px-1">{msg.time}</span>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/5 border border-white/5 w-fit">
                <Loader2 size={12} className="animate-spin text-cyan-400" />
                <span className="text-[10px] text-slate-400 font-mono">Kath réfléchit...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Formulaire de saisie */}
          <form onSubmit={handleSendMessage} className="p-2 border-t border-white/10 bg-black/40 flex gap-2">
            <input
              type="text"
              placeholder="Poser une question à l'IA..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400 font-sans"
              autoFocus
            />
            <button
              type="submit"
              disabled={loading}
              className="p-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 hover:opacity-90 transition-all cursor-pointer"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
