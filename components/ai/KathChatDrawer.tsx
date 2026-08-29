'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, X, Send, Mic, MicOff, Bot, User, 
  ShoppingBag, Heart, ShieldCheck, RefreshCw, Volume2 
} from 'lucide-react';
import { toast } from 'sonner';

type Message = {
  id: string;
  sender: 'user' | 'kath';
  text: string;
  timestamp: string;
};

type KathChatDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
};

export default function KathChatDrawer({
  isOpen,
  onClose,
  isDarkMode = true
}: KathChatDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-1',
      sender: 'kath',
      text: "👋 Bonjour ! Je suis KATH, votre assistante IA personnelle sur Novakorax. Comment puis-je vous aider aujourd'hui ? (Conseils de style, suivi de commande, tontines ou don FHT)",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Web Speech API Voice Input
  const handleToggleVoice = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error("La reconnaissance vocale n'est pas supportée sur ce navigateur.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'fr-FR';
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        toast.info("🎙️ Écoute vocale KATH en cours... Parlez maintenant.");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        toast.success(`Dicté : "${transcript}"`);
      };

      recognition.onerror = () => {
        setIsListening(false);
        toast.error("Erreur de captation vocale.");
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (_) {
      setIsListening(false);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/kath', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          userScope: 'customer'
        })
      });

      const data = await res.json();
      const kathReply = data.reply || "Je suis là pour vous guider sur le Market et dans vos choix streetwear !";

      const kathMsg: Message = {
        id: `kath-${Date.now()}`,
        sender: 'kath',
        text: kathReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, kathMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: `kath-err-${Date.now()}`,
        sender: 'kath',
        text: "Navrée pour la petite latence réseau. Je reste à votre entière disposition pour vous guider sur Novakorax !",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-[#0E244E]/95 backdrop-blur-2xl border-l border-[#00E5FF]/30 shadow-2xl flex flex-col justify-between transition-all duration-300 animate-slideInRight">
      
      {/* EN-TÊTE DU TIROIR */}
      <div className="p-5 border-b border-white/10 flex items-center justify-between bg-black/30">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-lg shadow-[#00E5FF]/20">
              <Sparkles size={20} className="animate-spin" style={{ animationDuration: '6s' }} />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 border-2 border-[#0E244E] rounded-full" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              KATH IA • Mode & Conseils
            </h3>
            <p className="text-[10px] font-mono text-cyan-300">Modèle Gemma 2 (9B) • En direct</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* ZONE DES MESSAGES CONVERSATIONNELS */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((m) => {
          const isKath = m.sender === 'kath';
          return (
            <div
              key={m.id}
              className={`flex gap-3 ${isKath ? 'justify-start' : 'justify-end'}`}
            >
              {isKath && (
                <div className="w-7 h-7 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 flex items-center justify-center text-[#00E5FF] shrink-0 mt-1">
                  <Bot size={14} />
                </div>
              )}

              <div className={`max-w-[82%] p-3.5 rounded-2xl text-xs space-y-1 ${
                isKath 
                  ? 'bg-black/60 border border-white/10 text-slate-200' 
                  : 'bg-gradient-to-r from-[#00E5FF] to-cyan-500 text-slate-950 font-semibold shadow-md'
              }`}>
                <p className="leading-relaxed whitespace-pre-line">{m.text}</p>
                <span className={`text-[9px] font-mono block text-right ${isKath ? 'text-slate-500' : 'text-slate-900/70'}`}>
                  {m.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="w-7 h-7 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 flex items-center justify-center text-[#00E5FF] shrink-0">
              <RefreshCw size={14} className="animate-spin" />
            </div>
            <div className="p-3 rounded-2xl bg-black/40 border border-white/10 text-xs text-cyan-300 font-mono animate-pulse">
              KATH réfléchit...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* PROMPTS RAPIDES & INPUT VOCAL / TEXTE */}
      <div className="p-4 border-t border-white/10 bg-black/40 space-y-3">
        {/* Raccourcis Prompts */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-[10px] font-mono">
          <button
            onClick={() => handleSend("Quel code promo est disponible ?")}
            className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 whitespace-nowrap cursor-pointer"
          >
            🎁 Code Promo
          </button>
          <button
            onClick={() => handleSend("Comment fonctionne le don FHT 2% ?")}
            className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 whitespace-nowrap cursor-pointer"
          >
            🤝 Don FHT
          </button>
          <button
            onClick={() => handleSend("Conseille-moi une tenue Streetwear")}
            className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 whitespace-nowrap cursor-pointer"
          >
            👕 Conseils Tenue
          </button>
        </div>

        {/* Champ de Saisie */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleVoice}
            className={`p-3 rounded-xl border transition-all cursor-pointer shrink-0 ${
              isListening 
                ? 'bg-rose-500 text-white border-rose-400 animate-pulse' 
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
            }`}
            title="Dictée Vocale"
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>

          <input
            type="text"
            placeholder="Posez une question à KATH..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 px-4 py-3 rounded-xl bg-black/60 border border-white/10 text-white text-xs outline-none focus:border-[#00E5FF] font-mono"
          />

          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="p-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-lg hover:scale-105 transition-all cursor-pointer disabled:opacity-40 shrink-0"
          >
            <Send size={16} />
          </button>
        </div>
      </div>

    </div>
  );
}
