'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Trophy, Award, Flame, Gift, Star, Crown, ChevronRight, CheckCircle2 } from 'lucide-react';

type GamifiedCampaignsHubProps = {
  isDarkMode: boolean;
};

type TopDonor = {
  rank: number;
  name: string;
  amount: string;
  badge: string;
  xp: number;
};

type RewardItem = {
  id: string;
  title: string;
  costXP: number;
  category: string;
  unlocked: boolean;
};

export default function GamifiedCampaignsHub({ isDarkMode }: GamifiedCampaignsHubProps) {
  const [userXP] = useState(1250);
  const [claimedRewards, setClaimedRewards] = useState<string[]>(['1']);

  const topDonors: TopDonor[] = [
    { rank: 1, name: 'Malonga Y. (Ambassadeur)', amount: '250,000 FCFA', badge: 'Diamant FHT 💎', xp: 3400 },
    { rank: 2, name: 'Dominique K.', amount: '180,000 FCFA', badge: 'Or Solidaire 🥇', xp: 2500 },
    { rank: 3, name: 'Soutien Anonyme #77', amount: '95,000 FCFA', badge: 'Argent Actif 🥈', xp: 1400 },
  ];

  const rewards: RewardItem[] = [
    { id: '1', title: 'Badge Exclusif "Fondateur FHT" sur le Profil', costXP: 500, category: 'Personnalisation', unlocked: true },
    { id: '2', title: 'Accès VIP au Gala Annuel de la Fondation', costXP: 1000, category: 'Événement', unlocked: true },
    { id: '3', title: 'Goodie Novakorax / FHT Offert (Casquette ou T-shirt)', costXP: 2000, category: 'Merchandise', unlocked: false },
  ];

  const handleClaimReward = (id: string, cost: number) => {
    if (userXP < cost) {
      toast.error("XP insuffisante pour débloquer cette récompense !");
      return;
    }
    if (!claimedRewards.includes(id)) {
      setClaimedRewards([...claimedRewards, id]);
      toast.success("🎁 Récompense débloquée avec succès !");
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-950'
    }`}>
      
      {/* En-tête Gamification */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FF7A00]/25 to-amber-500/25 text-[#FF7A00] border border-[#FF7A00]/40">
            <Trophy size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Campagnes & Classement Solidaire</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 uppercase border border-amber-500/30 flex items-center gap-1">
                <Flame size={12} /> Mode Gamifié Actif 🎮
              </span>
            </div>
            <p className="text-xs text-slate-400">Gagnez des points XP, collectionnez des badges et débloquez des récompenses exclusives.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-amber-400 bg-amber-500/10 px-4 py-2.5 rounded-2xl border border-amber-500/30 shadow-inner">
          <Star size={16} className="fill-amber-400" /> Votre Solde : <strong className="text-white">{userXP} XP</strong>
        </div>
      </div>

      {/* Classement des Donateurs (Leaderboard) */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <Crown size={16} className="text-amber-400" /> Panthéon des Donateurs (Top FHT)
        </h4>

        <div className="grid grid-cols-1 gap-3">
          {topDonors.map((donor) => (
            <div key={donor.rank} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-4 hover:border-[#FF7A00]/40 transition-all">
              <div className="flex items-center gap-4">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs font-mono shadow-md ${
                  donor.rank === 1 ? 'bg-amber-400 text-slate-950' : donor.rank === 2 ? 'bg-slate-300 text-slate-950' : 'bg-amber-700 text-white'
                }`}>
                  #{donor.rank}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-white flex items-center gap-2">
                    {donor.name}
                  </h5>
                  <span className="text-[10px] text-[#FF7A00] font-mono font-semibold">{donor.badge}</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-black text-emerald-400 font-mono block">{donor.amount}</span>
                <span className="text-[10px] text-slate-400 font-mono">{donor.xp} XP gagnés</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Boutique de Récompenses et Badges */}
      <div className="space-y-4 pt-2">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <Gift size={16} className="text-[#FF7A00]" /> Récompenses & Avantages Solidaires
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {rewards.map((reward) => {
            const isClaimed = claimedRewards.includes(reward.id);
            return (
              <div key={reward.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between space-y-4 hover:border-[#FF7A00]/40 transition-all">
                <div className="space-y-2">
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30 inline-block">
                    {reward.category}
                  </span>
                  <h5 className="text-xs font-bold text-white leading-snug">{reward.title}</h5>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <span className="text-[11px] font-mono font-bold text-amber-400">{reward.costXP} XP</span>
                  <button 
                    onClick={() => handleClaimReward(reward.id, reward.costXP)}
                    disabled={isClaimed}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 ${
                      isClaimed 
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                        : 'bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 hover:opacity-90'
                    }`}
                  >
                    {isClaimed ? <><CheckCircle2 size={12} /> Débloqué</> : 'Échanger'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}