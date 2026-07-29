'use client';

import { toast } from 'sonner';
import { Award, ShieldCheck, Zap, Sparkles, Star } from 'lucide-react';

type BadgesTabProps = {
  isDarkMode: boolean;
};

export default function BadgesTab({ isDarkMode }: BadgesTabProps) {
  const badges = [
    { id: 1, name: 'Pionnier Novakorax', desc: 'Membre actif dès la phase de lancement.', icon: Sparkles, color: 'text-[#00E5FF]', bg: 'bg-[#00E5FF]/10', border: 'border-[#00E5FF]/30', unlocked: true },
    { id: 2, name: 'Vendeur Platine', desc: 'Plus de 50 transactions validées avec succès.', icon: Award, color: 'text-[#FF7A00]', bg: 'bg-[#FF7A00]/10', border: 'border-[#FF7A00]/30', unlocked: true },
    { id: 3, name: 'Sécurité Maximale', desc: 'Authentification multi-canal biométrique active.', icon: ShieldCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', unlocked: true },
    { id: 4, name: 'Maître du Style Streetwear', desc: 'Créateur de collections exclusives.', icon: Star, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', unlocked: false },
  ];

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Award size={20} /> Badges, Récompenses & Gamification
          </h3>
          <p className="text-xs text-slate-400 mt-1">Vos distinctions obtenues grâce à votre engagement et votre activité sur la plateforme.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {badges.map((badge) => {
            const Icon = badge.icon;
            return (
              <div 
                key={badge.id}
                onClick={() => toast.success(`Badge "${badge.name}" : ${badge.unlocked ? 'Débloqué !' : 'En cours de progression.'}`)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                  badge.unlocked ? `${badge.bg} ${badge.border} hover:scale-[1.02]` : 'border-white/10 bg-black/20 opacity-60'
                }`}
              >
                <div className={`p-3 rounded-xl ${badge.bg} ${badge.color} mt-0.5`}>
                  <Icon size={24} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold">{badge.name}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${badge.unlocked ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/10 text-slate-400'}`}>
                      {badge.unlocked ? 'Débloqué' : 'Verrouillé'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{badge.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}