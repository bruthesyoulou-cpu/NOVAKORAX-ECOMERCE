'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ToggleLeft, ToggleRight, Sparkles, Video, Users, HelpCircle, ShieldAlert } from 'lucide-react';

type FeatureFlag = {
  name: string;
  key: string;
  is_enabled: boolean;
  description: string;
};

type FeatureFlagsGridProps = {
  isDarkMode: boolean;
};

const DEFAULT_FLAGS: FeatureFlag[] = [
  {
    name: 'Cabine AR 3D',
    key: 'ar_fitting_room',
    is_enabled: true,
    description: 'Permet aux clients d\'essayer virtuellement des vêtements en 3D via réalité augmentée.',
  },
  {
    name: 'In-Stream Shopping Reels',
    key: 'shopping_reels',
    is_enabled: true,
    description: 'Flux de reels/courtes vidéos avec achat direct de produits en cours de lecture.',
  },
  {
    name: 'Panier Collaboratif Temps Réel',
    key: 'collaborative_cart',
    is_enabled: true,
    description: 'Synchronisation instantanée du panier partagé entre amis.',
  },
  {
    name: 'Tirages Anti-Bots (Raffles)',
    key: 'anti_bot_raffles',
    is_enabled: true,
    description: 'Obligation de passer par un tirage au sort VRF pour l\'achat de pièces ultra-limitées.',
  }
];

export default function FeatureFlagsGrid({ isDarkMode }: FeatureFlagsGridProps) {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);

  useEffect(() => {
    const savedFlags = localStorage.getItem('novakorax_feature_flags');
    if (savedFlags) {
      try {
        setFlags(JSON.parse(savedFlags));
      } catch (e) {
        setFlags(DEFAULT_FLAGS);
      }
    } else {
      setFlags(DEFAULT_FLAGS);
      localStorage.setItem('novakorax_feature_flags', JSON.stringify(DEFAULT_FLAGS));
    }
  }, []);

  const handleToggle = (key: string) => {
    const updated = flags.map((flag) => {
      if (flag.key === key) {
        const nextState = !flag.is_enabled;
        toast.success(`Feature Flag [${flag.name}] ${nextState ? 'activé' : 'désactivé'} !`);
        return { ...flag, is_enabled: nextState };
      }
      return flag;
    });

    setFlags(updated);
    localStorage.setItem('novakorax_feature_flags', JSON.stringify(updated));

    // Déclencher un événement global pour propagation temps réel sur d'autres composants
    window.dispatchEvent(new CustomEvent('novakorax_feature_flags_updated', { detail: { key, flags: updated } }));
    window.dispatchEvent(new Event('storage'));
  };

  const getIcon = (key: string) => {
    switch (key) {
      case 'ar_fitting_room':
        return <Sparkles size={20} className="text-cyan-400" />;
      case 'shopping_reels':
        return <Video size={20} className="text-purple-400" />;
      case 'collaborative_cart':
        return <Users size={20} className="text-amber-400" />;
      case 'anti_bot_raffles':
        return <ShieldAlert size={20} className="text-rose-400" />;
      default:
        return <HelpCircle size={20} className="text-slate-400" />;
    }
  };

  return (
    <div className={`p-6 rounded-3xl border space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/75 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
    }`}>
      <div className="border-b border-white/10 pb-4 flex justify-between items-center">
        <div>
          <h3 className="text-base font-black uppercase tracking-wider text-[#00E5FF]">
            Feature Flags & Pilotage à Chaud
          </h3>
          <p className="text-xs text-slate-400 mt-1">Configurez l'activation instantanée des fonctionnalités globales.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {flags.map((flag) => (
          <div
            key={flag.key}
            className="p-5 rounded-2xl bg-black/40 border border-white/10 flex items-start justify-between gap-4 transition-all hover:border-[#00E5FF]/40"
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-white/5 shrink-0 mt-0.5">
                {getIcon(flag.key)}
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">{flag.name}</h4>
                <p className="text-xs text-slate-400 leading-relaxed max-w-[280px]">{flag.description}</p>
                <span className="inline-block text-[9px] font-mono text-cyan-400/80 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-900/30">
                  key: {flag.key}
                </span>
              </div>
            </div>

            <button
              onClick={() => handleToggle(flag.key)}
              className="p-1 rounded-xl text-slate-400 hover:text-white cursor-pointer transition-colors"
            >
              {flag.is_enabled ? (
                <ToggleRight size={38} className="text-cyan-400" />
              ) : (
                <ToggleLeft size={38} className="text-slate-500" />
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
