'use client';

import React from 'react';
import { ShoppingBag, ArrowLeftRight } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';

type SwitchToMarketButtonProps = {
  className?: string;
};

export default function SwitchToMarketButton({ className = '' }: SwitchToMarketButtonProps) {
  const handleSwitch = () => {
    triggerHapticClick();
    // Basculer vers l'espace Boutique/Market sans se déconnecter
    window.location.href = '/';
  };

  return (
    <button
      onClick={handleSwitch}
      className={`w-full min-h-[48px] py-3 px-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 hover:bg-cyan-500/20 text-cyan-400 text-xs font-black uppercase flex items-center justify-center gap-2 transition-all cursor-pointer select-none ${className}`}
    >
      <ShoppingBag size={16} />
      <span>Espace Market / Client</span>
      <ArrowLeftRight size={14} className="ml-1 opacity-70" />
    </button>
  );
}
