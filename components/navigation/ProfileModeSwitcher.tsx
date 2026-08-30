'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Store, Repeat } from 'lucide-react';

type ProfileModeSwitcherProps = {
  currentMode?: 'client' | 'vendeur';
  onModeChange?: (newMode: 'client' | 'vendeur') => void;
  isDarkMode?: boolean;
};

export default function ProfileModeSwitcher({
  currentMode: initialMode = 'client',
  onModeChange,
  isDarkMode = true
}: ProfileModeSwitcherProps) {
  const [activeMode, setActiveMode] = useState<'client' | 'vendeur'>(initialMode);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedRole = localStorage.getItem('novakorax_active_role') as 'client' | 'vendeur';
      if (savedRole && (savedRole === 'client' || savedRole === 'vendeur')) {
        setActiveMode(savedRole);
      }
    }
  }, []);

  const handleToggle = () => {
    const nextMode = activeMode === 'client' ? 'vendeur' : 'client';
    setActiveMode(nextMode);

    if (typeof window !== 'undefined') {
      localStorage.setItem('novakorax_active_role', nextMode);
      window.dispatchEvent(new CustomEvent('novakorax_role_switched', { detail: nextMode }));
      window.dispatchEvent(new Event('storage'));
    }

    if (nextMode === 'vendeur') {
      toast.success("🏪 Bascule activée : Mode Vendeur Pro (Gestion boutique & stocks)");
    } else {
      toast.info("🛍️ Bascule activée : Mode Client (Marketplace & Achats)");
    }

    if (onModeChange) {
      onModeChange(nextMode);
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 shadow-md hover:scale-[1.02] ${
        activeMode === 'vendeur'
          ? 'bg-gradient-to-r from-[#FF7A00]/20 to-[var(--accent-primary)]/20 border-[#FF7A00] text-[#FF7A00] shadow-[0_0_12px_rgba(255,122,0,0.3)]'
          : 'bg-[var(--accent-primary)]/10 border-[var(--accent-border)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/20 shadow-[0_0_12px_var(--accent-glow)]'
      }`}
      title="Bascule en 1 clic sans déconnexion"
    >
      {activeMode === 'vendeur' ? (
        <>
          <Store size={14} className="text-[#FF7A00]" />
          <span>Mode Vendeur</span>
          <Repeat size={12} className="text-slate-400" />
        </>
      ) : (
        <>
          <ShoppingBag size={14} className="text-[#00E5FF]" />
          <span>Mode Client</span>
          <Repeat size={12} className="text-slate-400" />
        </>
      )}
    </button>
  );
}
