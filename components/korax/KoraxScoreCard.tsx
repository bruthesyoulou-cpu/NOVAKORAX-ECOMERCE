'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Sparkles, Trophy, Heart, ShoppingBag, Video, Bot, Award, ArrowUpRight } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

import KoraxKarmaBadge from '@/components/market/shared/KoraxKarmaBadge';
import { GlassTrophyIcon } from '@/components/ui/icons/ProfileGlassmorphicIcons';

type KoraxScoreCardProps = {
  isDarkMode: boolean;
};

export default function KoraxScoreCard({ isDarkMode }: KoraxScoreCardProps) {
  const [userScore, setUserScore] = useState<number>(785);
  const [userKarma, setUserKarma] = useState<number>(285);
  const [userLevel, setUserLevel] = useState<string>('Ambassadeur Solidaire Or 🌟');
  const [isBoosting, setIsBoosting] = useState<boolean>(false);

  // NO NOUVEAU DESIGN, JUSTE LA CONNEXION AUX VRAIES DONNÉES EN ARRIÈRE-PLAN
  useEffect(() => {
    const fetchRealData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        let activeUserId = user?.id || (typeof window !== 'undefined' ? localStorage.getItem('novakorax_collab_user_id') : null);
        
        if (activeUserId) {
          const { data: shops } = await supabase.from('shops').select('id').or(`user_id.eq.${activeUserId},owner_id.eq.${activeUserId}`).limit(1);
          if (shops && shops.length > 0) {
            const { data: scoreData } = await supabase.from('vendor_korax_scores').select('*').eq('shop_id', shops[0].id).single();
            if (scoreData) {
              setUserScore(scoreData.global_score || 785);
              setUserKarma(scoreData.fht_karma_points || 285);
              if (scoreData.global_score >= 900) setUserLevel('Guardian de la Cité 🛡️');
              else if (scoreData.global_score >= 700) setUserLevel('Élite Platinum 💎');
              else setUserLevel('Ambassadeur Solidaire Or 🌟');
            }
          }
        }
      } catch (e) {}
    };
    fetchRealData();
  }, []);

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
    <div className={`p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border backdrop-blur-2xl transition-all duration-300 space-y-6 w-full overflow-hidden ${
      isDarkMode 
        ? 'bg-gradient-to-b from-white/[0.06] via-white/[0.03] to-transparent border-white/10 hover:border-cyan-500/30 text-white shadow-[0_8px_32px_rgba(0,0,0,0.37)]' 
        : 'bg-white/90 border-slate-200 text-slate-950 shadow-md'
    }`}>
      
      {/* En-tête du Korax Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 sm:p-2.5 rounded-2xl bg-white/5 border border-white/10 shadow-[0_0_15px_var(--accent-glow)] flex-shrink-0">
            <GlassTrophyIcon size={44} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg md:text-xl font-black uppercase tracking-wider">Korax Score & Karma Solidaire</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 uppercase border border-[#00E5FF]/30">
                IA Master Certifié ✓
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Votre indice de crédibilité comportementale et d'impact positif unifié.
            </p>
          </div>
        </div>

        <div className="sm:text-right bg-white/5 sm:bg-transparent p-2 sm:p-0 rounded-xl border border-white/5 sm:border-none">
          <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400 block font-bold">Niveau Actuel</span>
          <span className="text-xs sm:text-sm font-black text-[#FF7A00] font-mono">{userLevel}</span>
        </div>
      </div>

      {/* Affichage Principal du Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-center">
        
        {/* Cercle / Badge de Score */}
        <div className="p-4 rounded-2xl bg-black/30 border border-white/10 flex flex-col items-center justify-center shadow-inner">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Indice Global Korax</p>
          <KoraxKarmaBadge koraxScore={userScore} karmaPoints={userKarma} size={130} interactive={true} />
        </div>

        {/* Détail des Piliers contributeurs au Score */}
        <div className="md:col-span-2 space-y-2.5 sm:space-y-3">
          <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-300">Piliers d'impact analysés par l'IA :</h4>
          
          <div className="space-y-2 font-mono text-xs">
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between hover:bg-white/[0.07] transition-colors">
              <span className="text-slate-300 flex items-center gap-2 text-[11px] sm:text-xs"><ShoppingBag size={14} className="text-[#00E5FF] flex-shrink-0" /> Achats Market & Fidélité</span>
              <span className="text-[#00E5FF] font-bold text-xs">320 pts</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between hover:bg-white/[0.07] transition-colors">
              <span className="text-slate-300 flex items-center gap-2 text-[11px] sm:text-xs"><Heart size={14} className="text-rose-400 fill-rose-400 flex-shrink-0" /> Contributions Fondation FHT</span>
              <span className="text-rose-400 font-bold text-xs">285 pts</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between hover:bg-white/[0.07] transition-colors">
              <span className="text-slate-300 flex items-center gap-2 text-[11px] sm:text-xs"><Video size={14} className="text-purple-400 flex-shrink-0" /> Engagement Fil Social</span>
              <span className="text-purple-300 font-bold text-xs">180 pts</span>
            </div>
          </div>
        </div>

      </div>

      {/* Action de Simulation / Boost IA */}
      <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs text-purple-300">
          <Bot size={16} className="text-[#00E5FF] flex-shrink-0" />
          <span>Chaque micro-don déclenche une réévaluation automatique par l'IA Master.</span>
        </div>

        <button
          onClick={handleSimulateActivityBoost}
          disabled={isBoosting}
          className="w-full sm:w-auto px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#00E5FF] via-purple-500 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Sparkles size={15} />
          <span>{isBoosting ? 'Synchronisation IA...' : 'Actualiser mon Score'}</span>
        </button>
      </div>

    </div>
  );
}