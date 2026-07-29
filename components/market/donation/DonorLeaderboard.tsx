'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Trophy, Star, Award, Sparkles, Gift, Users, BellRing, ArrowUpRight } from 'lucide-react';

type DonorLeaderboardProps = {
  isDarkMode: boolean;
};

export default function DonorLeaderboard({ isDarkMode }: DonorLeaderboardProps) {
  const [userPoints, setUserPoints] = useState<number>(1450); // Points de fidélité solidaire
  const [donorsList] = useState([
    { rank: 1, name: 'Malonga Youlou', totalDonated: 125000, badge: 'Membre Or 🥇', isUser: true },
    { rank: 2, name: 'Dominique Kathleen', totalDonated: 98000, badge: 'Membre Argent 🥈', isUser: false },
    { rank: 3, name: 'Kévin S.', totalDonated: 45000, badge: 'Donateur Actif ⭐', isUser: false },
    { rank: 4, name: 'Aïssatou D.', totalDonated: 30000, badge: 'Donateur Actif ⭐', isUser: false },
  ]);

  const handleConvertPoints = () => {
    if (userPoints < 500) {
      toast.error("Il vous faut au moins 500 points pour convertir en bon de réduction.");
      return;
    }
    setUserPoints(prev => prev - 500);
    toast.success("🎁 500 points convertis avec succès ! Un bon de réduction de 5 000 FCFA a été ajouté à votre panier Market.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-950'
    }`}>
      
      {/* En-tête Classement & Gamification */}
      <div className="flex items-center justify-between border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Trophy size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Classement Social & Fidélité Solidaire</h3>
            <p className="text-xs text-slate-400">Gouvernance intelligente et impact supervisés par l'IA Master</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] uppercase flex items-center gap-1">
          <Star size={12} className="fill-[#FF7A00]" /> Badge “Donateur Actif”
        </span>
      </div>

      {/* Notification IA & Rapport d'Impact en temps réel */}
      <div className="p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-start gap-3.5">
        <BellRing size={22} className="text-[#00E5FF] shrink-0 mt-0.5 animate-bounce" />
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold text-[#00E5FF] uppercase">Notification IA Fondation FHT</span>
          <p className="text-xs text-cyan-200 leading-snug">
            “Excellente nouvelle ! Grâce aux micro-dons cumulés de la communauté cette semaine, votre contribution a aidé à financer la fourniture de kits scolaires pour 12 enfants.”
          </p>
        </div>
      </div>

      {/* Programme Fidélité Solidaire (Points & Réductions) */}
      <div className="p-6 rounded-3xl bg-black/60 border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-400">Vos Points de Fidélité Solidaire</span>
            <h4 className="text-3xl font-black font-mono text-[#00E5FF]">{userPoints} PTS</h4>
          </div>
          <button
            onClick={handleConvertPoints}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md hover:opacity-90 transition-all flex items-center gap-1.5"
          >
            <Gift size={14} /> Convertir en Réduction (-5k FCFA)
          </button>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Chaque don (automatique ou manuel) vous rapporte des points bonus convertibles instantanément en bons de réduction valables sur tout le Market Novakorax.
        </p>
      </div>

      {/* Classement Social des Donateurs FHT */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Users size={16} className="text-[#00E5FF]" /> Tableau d'Honneur de la Communauté
        </h4>

        <div className="space-y-2.5">
          {donorsList.map((donor) => (
            <div 
              key={donor.rank} 
              className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                donor.isUser 
                  ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.2)]' 
                  : 'bg-white/5 border-white/10'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs font-mono ${
                  donor.rank === 1 ? 'bg-amber-400 text-slate-950' : donor.rank === 2 ? 'bg-slate-300 text-slate-950' : 'bg-white/10 text-white'
                }`}>
                  #{donor.rank}
                </span>
                <div>
                  <h5 className="text-xs font-black text-white flex items-center gap-2">
                    {donor.name} {donor.isUser && <span className="text-[9px] font-mono text-[#00E5FF]">(Vous)</span>}
                  </h5>
                  <span className="text-[10px] text-slate-400">{donor.badge}</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono font-black text-emerald-400">{donor.totalDonated.toLocaleString()} FCFA</span>
                <p className="text-[9px] text-slate-500 uppercase">Total Donné</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}