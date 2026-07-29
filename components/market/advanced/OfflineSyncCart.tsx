'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Trophy, Gamepad2, Sparkles, Gift, Zap, Award, Star } from 'lucide-react';

type GamifiedMarketProps = {
  isDarkMode: boolean;
};

export default function GamifiedMarket({ isDarkMode }: GamifiedMarketProps) {
  const [userCoins, setUserCoins] = useState(1250);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rewardWon, setRewardWon] = useState<string | null>(null);

  const handleSpinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setRewardWon(null);

    setTimeout(() => {
      setIsSpinning(false);
      const rewards = ["-15% sur tout le catalogue", "500 Points Fidélité IA", "Livraison Gratuite Pro", "Cadeau Surprise Novakorax"];
      const won = rewards[Math.floor(Math.random() * rewards.length)];
      setRewardWon(won);
      setUserCoins(prev => prev + 100);
      toast.success(`🎉 Félicitations ! Vous avez gagné : ${won} !`);
    }, 1500);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête Marketplace Gamifié */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Gamepad2 size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Marketplace Gamifié & Mini-Jeux</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-300 uppercase">
                Mode Arcade
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Jouez, tentez votre chance et remportez des réductions immédiates et des points de fidélité.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-black/60 px-4 py-2.5 rounded-2xl border border-white/10 text-xs font-mono text-amber-400">
          <Trophy size={16} /> Solde : {userCoins} Coins IA
        </div>
      </div>

      {/* Roue de la Fortune / Mini-Jeu Principal */}
      <div className="p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl text-center space-y-6">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 uppercase">
            Événement Quotidien
          </span>
          <h4 className="text-xl font-black uppercase tracking-wider text-white">La Roue Magique Novakorax</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Faites tourner la roue pour débloquer des avantages exclusifs supervisés par l'IA Market.
          </p>
        </div>

        <div className="py-8">
          <div className={`w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-[#FF7A00] to-[#00E5FF] p-1 flex items-center justify-center shadow-[0_0_30px_rgba(255,122,0,0.4)] ${isSpinning ? 'animate-spin' : ''}`}>
            <div className="w-full h-full rounded-full bg-slate-950 flex flex-col items-center justify-center text-center p-2">
              <Sparkles size={24} className="text-[#00E5FF] animate-pulse" />
              <span className="text-[10px] font-bold text-white uppercase pt-1">{isSpinning ? "Tirage..." : "Tentez !"}</span>
            </div>
          </div>
        </div>

        {rewardWon && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold animate-fadeIn">
            🎁 Récompense obtenue : {rewardWon}
          </div>
        )}

        <button
          onClick={handleSpinWheel}
          disabled={isSpinning}
          className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 mx-auto"
        >
          <Zap size={16} /> {isSpinning ? "Calcul de la chance..." : "Faire tourner la roue (100 Coins)"}
        </button>
      </div>

    </div>
  );
}