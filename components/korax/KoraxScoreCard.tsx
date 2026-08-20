'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Sparkles, Trophy, Heart, ShoppingBag, Video, Bot, Award, ArrowUpRight } from 'lucide-react';

import KoraxKarmaBadge from '@/components/market/shared/KoraxKarmaBadge';

type KoraxScoreCardProps = {
  isDarkMode: boolean;
};

export default function KoraxScoreCard({ isDarkMode }: KoraxScoreCardProps) {
  const [userScore, setUserScore] = useState<number>(785);
  const [userKarma, setUserKarma] = useState<number>(285);
  const [userLevel, setUserLevel] = useState<string>('Ambassadeur Solidaire Or 🌟');
  const [isBoosting, setIsBoosting] = useState<boolean>(false);

  const handleSimulateActivityBoost = () => {
    setIsBoosting(true);
    toast.info("🤖 IA Master : Analyse de vos dernières interactions sur le Market et la Fondation FHT...");

    setTimeout(() => {
      setIsBoosting(false);
      const newScore = Math.min(1000, userScore + 35);
      const newKarma = userKarma + 15;
      setUserScore(newScore);
      setUserKarma(newKarma);
      
      // Ajustement dynamique du niveau
      if (newScore >= 900) {
        setUserLevel('Guardian de la Cité 🛡️');
      } else if (newScore >= 700) {
        setUserLevel('Élite Platinum 💎');
      } else {
        setUserLevel('Ambassadeur Solidaire Or 🌟');
      }

      toast.success(`✨ Score Korax mis à jour : +35 points ! (Total : ${newScore} pts) - Privilèges VIP débloqués !`);
    }, 1200);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête du Korax Score */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40 shadow-inner">
            <Trophy size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Korax Score & Karma Solidaire</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 uppercase border border-[#00E5FF]/30">
                IA Master Certifié ✓
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Votre indice de crédibilité comportementale et d'impact positif unifié.
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-bold">Niveau Actuel</span>
          <span className="text-xs font-black text-[#FF7A00] font-mono">{userLevel}</span>
        </div>
      </div>

      {/* Affichage Principal du Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        
        {/* Cercle / Badge de Score (Intégration du composant KoraxKarmaBadge) */}
        <div className="p-4 rounded-3xl bg-black/40 border border-[#00E5FF]/30 flex flex-col items-center justify-center shadow-inner">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Indice Global Korax</p>
          <KoraxKarmaBadge koraxScore={userScore} karmaPoints={userKarma} size={130} interactive={true} />
        </div>

        {/* Détail des Piliers contributeurs au Score */}
        <div className="md:col-span-2 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Piliers d'impact analysés par l'IA :</h4>
          
          <div className="space-y-2 font-mono text-xs">
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
              <span className="text-slate-300 flex items-center gap-2"><ShoppingBag size={14} className="text-[#00E5FF]" /> Achats Market & Fidélité</span>
              <span className="text-[#00E5FF] font-bold">320 pts</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
              <span className="text-slate-300 flex items-center gap-2"><Heart size={14} className="text-rose-400 fill-rose-400" /> Contributions Fondation FHT (Dons & Lives)</span>
              <span className="text-rose-400 font-bold">285 pts</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
              <span className="text-slate-300 flex items-center gap-2"><Video size={14} className="text-purple-400" /> Engagement Fil Social & Partages</span>
              <span className="text-purple-300 font-bold">180 pts</span>
            </div>
          </div>
        </div>

      </div>

      {/* Action de Simulation / Boost IA */}
      <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-purple-300">
          <Bot size={16} className="text-[#00E5FF]" />
          <span>Chaque micro-don ou interaction live déclenche une réévaluation automatique par l'IA Master.</span>
        </div>

        <button
          onClick={handleSimulateActivityBoost}
          disabled={isBoosting}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF] via-purple-500 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center gap-2"
        >
          <Sparkles size={16} />
          <span>{isBoosting ? 'Synchronisation IA...' : 'Actualiser mon Score Korax'}</span>
        </button>
      </div>

    </div>
  );
}