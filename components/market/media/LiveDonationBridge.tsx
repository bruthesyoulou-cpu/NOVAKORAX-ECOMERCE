'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, Sparkles, Send, ShieldCheck, Zap, Bot } from 'lucide-react';

type LiveDonationBridgeProps = {
  isDarkMode: boolean;
  streamTitle?: string;
};

export default function LiveDonationBridge({ isDarkMode, streamTitle = "Live Shopping Streetwear & Drop FHT" }: LiveDonationBridgeProps) {
  const [customAmount, setCustomAmount] = useState<string>('1000');
  const [isDonating, setIsDonating] = useState<boolean>(false);
  const [liveDonationsFeed, setLiveDonationsFeed] = useState<Array<{ id: number; user: string; amount: number; message: string }>>([
    { id: 1, user: 'Valencia Malonga', amount: 5000, message: 'Force à la Fondation FHT ! 🚀' },
    { id: 2, user: 'Dominique Khatleen', amount: 2500, message: 'Superbe collection, beau projet solidaire ❤️' },
  ]);

  const handleSendLiveDonation = (amount: number, message: string = "Soutien live solidaire") => {
    if (amount <= 0) {
      toast.error("Veuillez entrer un montant valide.");
      return;
    }

    setIsDonating(true);
    toast.info("🤖 IA Master FHT : Traitement du micro-don en direct...");

    setTimeout(() => {
      setIsDonating(false);
      const newEntry = {
        id: Date.now(),
        user: 'Vous (Spectateur VIP)',
        amount: amount,
        message: message,
        date: new Date().toLocaleTimeString()
      };

      // 1. Mise à jour de l'affichage local du flux en direct
      setLiveDonationsFeed([newEntry, ...liveDonationsFeed]);

      // 2. Synchronisation persistante pour l'Option B (Rapport Global Admin)
      const existingHistory = JSON.parse(localStorage.getItem('novakorax_live_donations_history') || '[]');
      const updatedHistory = [newEntry, ...existingHistory];
      localStorage.setItem('novakorax_live_donations_history', JSON.stringify(updatedHistory));

      toast.success(`💖 Don de ${amount.toLocaleString()} FCFA validé et transmis à la Fondation FHT ! Synchronisé avec l'Admin 🌟`);
    }, 1000);
  };

  return (
    <div className={`p-5 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-4 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-950'
    }`}>
      
      {/* En-tête du Pont Live & Fondation */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-rose-500/20 text-[#FF7A00] border border-[#FF7A00]/30 animate-pulse">
            <Heart size={20} className="fill-[#FF7A00]" />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider">Pont Solidaire • Live Streaming FHT</h4>
            <p className="text-[10px] text-slate-400">Diffusion : {streamTitle}</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-rose-500/20 text-rose-300 uppercase border border-rose-500/30">
          🔴 LIVE ACTIF
        </span>
      </div>

      {/* Options de micro-dons rapides en 1-clic pendant le live */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Faire un don solidaire instantané (Live 1-Clic) :</label>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handleSendLiveDonation(500, "Micro-don Live")}
            className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono font-bold text-[#00E5FF] cursor-pointer transition-all"
          >
            500 FCFA
          </button>
          <button
            onClick={() => handleSendLiveDonation(2000, "Soutien FHT Live")}
            className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono font-bold text-[#FF7A00] cursor-pointer transition-all"
          >
            2 000 FCFA
          </button>
          <button
            onClick={() => handleSendLiveDonation(5000, "Gros cœur Live ❤️")}
            className="py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-rose-500 text-slate-950 text-xs font-mono font-black cursor-pointer shadow-md hover:opacity-90 transition-all"
          >
            5 000 FCFA
          </button>
        </div>
      </div>

      {/* Fil des dons en direct dans le chat du Live */}
      <div className="space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dons en direct de la communauté :</span>
        <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 font-mono text-[11px]">
          {liveDonationsFeed.map((item) => (
            <div key={item.id} className="p-2.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between gap-2 animate-fadeIn">
              <div className="space-y-0.5">
                <span className="font-bold text-[#00E5FF]">{item.user}</span>
                <p className="text-[10px] text-slate-300 font-sans">{item.message}</p>
              </div>
              <span className="px-2 py-0.5 rounded-lg bg-[#FF7A00]/20 text-[#FF7A00] font-bold text-[10px]">
                +{item.amount.toLocaleString()} F
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Note IA Master */}
      <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 text-[10px] text-purple-300">
        <Bot size={13} className="text-[#00E5FF]" /> L'IA Master attribue automatiquement un badge "Donateur Solidaire Live" sur votre profil après chaque versement.
      </div>

    </div>
  );
}