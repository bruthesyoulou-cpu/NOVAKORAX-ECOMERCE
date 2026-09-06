'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Trophy, ShieldCheck, Heart, Zap, CheckCircle2 } from 'lucide-react';

type KoraxScoreKarmaHubProps = {
  isDarkMode: boolean;
  userName?: string;
  userType?: 'vendeur' | 'acheteur';
};

export default function KoraxScoreKarmaHub({ isDarkMode, userName = "Delice Malonga", userType = 'vendeur' }: KoraxScoreKarmaHubProps) {
  const [profileData] = useState({
    koraxScore: userType === 'vendeur' ? 94.5 : 98.0,
    level: userType === 'vendeur' ? 'Élite Diamant 💎' : 'Acheteur VIP 🌟',
    productRating: userType === 'vendeur' ? 4.9 : 5.0,
    deliverySpeed: userType === 'vendeur' ? '98%' : 'N/A (Achat)',
    socialEngagement: 'Très Élevé',
    karmaPoints: userType === 'vendeur' ? 4850 : 2200,
    microDonTotal: userType === 'vendeur' ? '35,000 FCFA' : '12,500 FCFA',
    blockchainVerified: true,
  });

  const [leaderboard] = useState([
    { rank: 1, name: 'Novakorax Official Store', score: 98.2, karma: 7400, badge: 'Trusted Seller 👑' },
    { rank: 2, name: 'Dominique Khatleen (Boutique)', score: 96.0, karma: 6100, badge: 'Solidaire d\'Or 🥇' },
    { rank: 3, name: `${userName} (${userType === 'vendeur' ? 'Vendeur Pro' : 'Acheteur'})`, score: profileData.koraxScore, karma: profileData.karmaPoints, badge: userType === 'vendeur' ? 'Top Pro 🌟' : 'Client Solidaire ✓' },
  ]);

  const handleClaimReward = () => {
    if (userType === 'vendeur') {
      toast.success("🎁 Avantage IA activé : +15% de visibilité sur votre catalogue Market !");
    } else {
      toast.success("🎁 Récompense Acheteur activée : -10% de réduction sur votre prochaine commande FHT !");
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-950'
    }`}>
      
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-amber-500/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Sparkles size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Korax Score & Karma Solidaire</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] uppercase border border-[#FF7A00]/30">
                {userType === 'vendeur' ? 'Espace Vendeur 🏪' : 'Espace Acheteur 👤'}
              </span>
            </div>
            <p className="text-xs text-slate-400">Évaluation de réputation, réactivité et impact humanitaire supervisés par l'IA Master.</p>
          </div>
        </div>

        <button 
          onClick={handleClaimReward}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-[0_0_15px_rgba(255,122,0,0.3)] flex items-center gap-2"
        >
          <Zap size={16} /> Réclamer les Avantages IA
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#00E5FF] uppercase tracking-wider">Indicateur de Fiabilité</span>
              <h4 className="text-base font-black text-white">Korax Score Global</h4>
            </div>
            <div className="p-3 rounded-2xl bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30 font-mono text-lg font-black">
              {profileData.koraxScore}/100
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Notes & Avis :</span>
              <span className="text-white font-bold">{profileData.productRating} ⭐</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Fiabilité / Réactivité :</span>
              <span className="text-emerald-400 font-bold">{profileData.deliverySpeed}</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Engagement Social :</span>
              <span className="text-[#FF7A00] font-bold">{profileData.socialEngagement}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
              <ShieldCheck size={14} /> Statut : {profileData.level}
            </span>
            <span className="text-[10px] font-mono text-slate-400">Vérifié par IA Market</span>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#FF7A00] uppercase tracking-wider">Impact Humanitaire FHT</span>
              <h4 className="text-base font-black text-white">Karma Solidaire</h4>
            </div>
            <div className="p-3 rounded-2xl bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/30 font-mono text-lg font-black">
              {profileData.karmaPoints} XP
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Micro-dons Générés :</span>
              <span className="text-emerald-400 font-bold">{profileData.microDonTotal}</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Campagnes FHT Soutenues :</span>
              <span className="text-white font-bold">12 Campagnes</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Traçabilité Blockchain :</span>
              <span className="text-cyan-400 font-bold flex items-center gap-1">
                <CheckCircle2 size={12} /> Sécurisé & Ancré
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#FF7A00] flex items-center gap-1">
              <Heart size={14} className="fill-[#FF7A00]" /> Badge Officiel : Solidaire ✓
            </span>
            <span className="text-[10px] font-mono text-slate-400">Synchro FHT</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Trophy size={16} className="text-amber-400" /> Panthéon des Meilleurs Scores & Karma FHT
          </h4>
          <span className="text-[10px] font-mono text-slate-400">Mise à jour en temps réel</span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {leaderboard.map((item) => (
            <div key={item.rank} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="w-8 h-8 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/30 text-[#FF7A00] font-black text-xs flex items-center justify-center font-mono">
                  #{item.rank}
                </span>
                <div>
                  <h5 className="text-xs font-bold text-white">{item.name}</h5>
                  <span className="text-[10px] text-[#FF7A00] font-mono">{item.badge}</span>
                </div>
              </div>

              <div className="flex items-center gap-6 text-right">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">Korax Score</span>
                  <span className="text-xs font-black text-[#00E5FF] font-mono">{item.score}/100</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">Karma</span>
                  <span className="text-xs font-black text-amber-400 font-mono">{item.karma} XP</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}