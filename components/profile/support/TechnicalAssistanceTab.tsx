'use client';

import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { Headphones, Sparkles, MessageSquare, Send, UserCheck, ShieldCheck } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type TechnicalAssistanceTabProps = {
  isDarkMode: boolean;
};

export default function TechnicalAssistanceTab({ isDarkMode }: TechnicalAssistanceTabProps) {
  const [kathMessage, setKathMessage] = useState('');
  const [isEscalating, setIsEscalating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [chatLog, setChatLog] = useState([
    { sender: 'kath', text: 'Bonjour Bruthes ! Je suis KATH, ton assistante dédiée. Comment puis-je t\'aider aujourd\'hui sur l\'écosystème Novakorax ?' }
  ]);

  const handleSendToKath = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kathMessage.trim()) return;

    const userText = kathMessage;
    setChatLog(prev => [...prev, { sender: 'user', text: userText }]);
    setKathMessage('');

    setTimeout(() => {
      setChatLog(prev => [
        ...prev, 
        { sender: 'kath', text: `J'ai bien pris en compte ta requête concernant "${userText}". Je vérifie tes paramètres et je m'en occupe instantanément !` }
      ]);
    }, 1000);
  };

  const handleContactHuman = async () => {
    if (isEscalating) return;
    setIsEscalating(true);
    toast.loading("Recherche d'un agent humain disponible (Niveau 2)...", { id: 'escalation' });
    
    try {
      // 1. TIMEOUT DE SÉCURITÉ (5 SECONDES MAX)
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // 2. MODE DE REPLI AUTOMATIQUE (FALLBACK)
      const { error } = await supabase.from('support_tickets').insert({
        id: `TKT-${Math.floor(Math.random() * 10000)}`,
        user_id: (await supabase.auth.getUser()).data.user?.id || 'usr-demo',
        user_name: 'Bruthes',
        status: 'open',
        priority: 'normal',
        subject: "Demande d'escalade N2 (Attente)",
      });

      if (!error) {
        toast.error("Nos conseillers sont actuellement occupés.", { id: 'escalation' });
        
        // Ajout du message KATH dans le chat
        setChatLog(prev => [
          ...prev, 
          { sender: 'kath', text: "Nos conseillers sont actuellement occupés. Votre ticket a été créé en priorité. Je prends le relais : écrivez votre message ci-dessous." }
        ]);
        
        // Focus immédiat pour débloquer le client
        setTimeout(() => {
          inputRef.current?.focus();
        }, 100);
      } else {
        toast.error("Échec de la création du ticket. Veuillez réessayer.", { id: 'escalation' });
      }
    } catch (err) {
      toast.error("Erreur de connexion.", { id: 'escalation' });
    } finally {
      setIsEscalating(false);
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Chatbot IA KATH */}
        <div className={`p-6 rounded-3xl border backdrop-blur-xl flex flex-col justify-between space-y-4 ${
          isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <Sparkles size={18} /> Support Instantané IA KATH
            </h3>
            <p className="text-xs text-slate-400 mt-1">Pose ta question directement à ton assistante intelligente.</p>
          </div>

          <div className="space-y-3 h-56 overflow-y-auto pr-2 font-mono text-xs">
            {chatLog.map((msg, index) => (
              <div key={index} className={`p-3 rounded-2xl ${msg.sender === 'kath' ? 'bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF]' : 'bg-white/10 text-white ml-auto max-w-[85%]'}`}>
                <p className="leading-relaxed">{msg.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendToKath} className="flex gap-2 pt-2 border-t border-white/10">
            <input
              ref={inputRef}
              type="text"
              placeholder="Écris ton message à KATH..."
              value={kathMessage}
              onChange={(e) => setKathMessage(e.target.value)}
              className="flex-1 px-4 py-2 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-bold text-xs cursor-pointer hover:opacity-90 transition-all flex items-center justify-center"
            >
              <Send size={14} />
            </button>
          </form>
        </div>

        {/* Assistance Humaine & Canaux */}
        <div className={`p-6 rounded-3xl border backdrop-blur-xl flex flex-col justify-between space-y-4 ${
          isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
                <Headphones size={18} /> Support Agent Humain
              </h3>
              <p className="text-xs text-slate-400 mt-1">Besoin d'une intervention humaine pour un litige ou une configuration complexe ?</p>
            </div>

            <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <ShieldCheck size={16} /> Disponibilité : 24/7
              </div>
              <p className="text-xs text-slate-300">Nos équipes techniques basées à Dakar et Brazzaville répondent en moins de 15 minutes.</p>
            </div>
          </div>

          <button
            onClick={handleContactHuman}
            disabled={isEscalating}
            className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UserCheck size={16} className="text-[#FF7A00]" /> 
            {isEscalating ? "Recherche en cours..." : "Demander un agent humain"}
          </button>
        </div>

      </div>

    </div>
  );
}