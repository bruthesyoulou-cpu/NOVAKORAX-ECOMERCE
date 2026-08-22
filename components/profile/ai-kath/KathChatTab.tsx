'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Send, Bot, User, Zap } from 'lucide-react';

type KathChatTabProps = {
  isDarkMode: boolean;
};

export default function KathChatTab({ isDarkMode }: KathChatTabProps) {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'kath', text: "Bonjour Bruthes ! Je suis KATH, ton assistante intelligente. Tu as une hausse de 20% d'activité sur ton store Novakorax ce mois-ci. Comment puis-je t'aider ?" },
    { id: 2, sender: 'user', text: "Peux-tu vérifier le niveau de sécurité de mes clés API ?" },
    { id: 3, sender: 'kath', text: "J'ai vérifié tes clés API. Tout est sécurisé et actif. Veux-tu que j'active l'authentification biométrique renforcée pour tes transactions ?" },
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMsg = { id: messages.length + 1, sender: 'user', text: input };
    setMessages([...messages, newMsg]);
    setInput('');

    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        sender: 'kath',
        text: "J'ai bien pris en compte ta demande. Je synchronise les paramètres avec ton écosystème Novakorax en temps réel !"
      }]);
      toast.success("KATH a répondu à votre message.");
    }, 1000);
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <Sparkles size={20} /> Dialogue en Direct avec IA KATH
            </h3>
            <p className="text-xs text-slate-400 mt-1">Assistante dédiée pour piloter, sécuriser et optimiser votre compte.</p>
          </div>
          <span className="px-3 py-1 rounded-full text-[10px] font-mono bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30 flex items-center gap-1">
            <Zap size={12} /> KATH Active
          </span>
        </div>

        {/* Zone de messages */}
        <div className="h-72 overflow-y-auto space-y-3 p-4 rounded-2xl border border-white/10 bg-black/30">
          {messages.map((m) => (
            <div key={m.id} className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`p-2 rounded-xl ${m.sender === 'user' ? 'bg-[#FF7A00]/20 text-[#FF7A00]' : 'bg-[#00E5FF]/20 text-[#00E5FF]'}`}>
                {m.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                m.sender === 'user' 
                  ? 'bg-[#FF7A00]/10 border border-[#FF7A00]/30 text-white rounded-tr-none' 
                  : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none'
              }`}>
                {m.text}
              </div>
            </div>
          ))}
        </div>

        {/* Suggestions Rapides d'IA Styliste Morpho & Météo */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              const msg = "🌤️ Quelle tenue streetwear me conseilles-tu selon la météo du jour à Dakar (28°C, ciel ensoleillé) ?";
              setMessages(prev => [...prev, { id: prev.length + 1, sender: 'user', text: msg }]);
              setTimeout(() => {
                setMessages(prev => [...prev, {
                  id: prev.length + 1,
                  sender: 'kath',
                  text: "🌤️ Pour 28°C à Dakar : je te recommande le T-Shirt Respirant Novakorax 'Solaris Prime' en coton lourd 240g avec le short cargo technique et la casquette snapback anti-UV. Style épuré, confort thermique garanti !"
                }]);
                toast.success("KATH a généré votre recommandation météo !");
              }, 900);
            }}
            className="px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] font-bold hover:bg-cyan-500/20 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>🌤️ Tenue selon la météo du jour</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const msg = "📸 Peux-tu analyser mon style vestimentaire par photo et adapter mes recommandations morphologiques ?";
              setMessages(prev => [...prev, { id: prev.length + 1, sender: 'user', text: msg }]);
              setTimeout(() => {
                setMessages(prev => [...prev, {
                  id: prev.length + 1,
                  sender: 'kath',
                  text: "📸 Analyse visuelle activée : Ta silhouette s'accorde parfaitement avec des coupes 'Oversize Boxy' sur le haut combinées à des pantalons cargo structurés. Ton profil morphologique a été enregistré pour tes prochains filtres Market !"
                }]);
                toast.success("Analyse morphologique complétée par KATH !");
              }, 900);
            }}
            className="px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[11px] font-bold hover:bg-purple-500/20 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>📸 Analyser mon style par photo</span>
          </button>
        </div>

        {/* Formulaire d'envoi */}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            placeholder="Pose ta question à KATH (ex: Optimise mes ventes streetwear...)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5"
          >
            <Send size={16} /> Envoyer
          </button>
        </form>

      </div>

    </div>
  );
}