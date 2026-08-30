'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Store, Repeat } from 'lucide-react';

type ProfileRoleSwitcherProps = {
  activeRole?: 'client' | 'vendeur';
  onRoleChange?: (newRole: 'client' | 'vendeur') => void;
  isDarkMode?: boolean;
};

export default function ProfileRoleSwitcher({
  activeRole: initialRole = 'client',
  onRoleChange,
  isDarkMode = true
}: ProfileRoleSwitcherProps) {
  const [currentRole, setCurrentRole] = useState<'client' | 'vendeur'>(initialRole);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('novakorax_active_role') as 'client' | 'vendeur';
      if (saved && (saved === 'client' || saved === 'vendeur')) {
        setCurrentRole(saved);
      }
    }
  }, []);

  const handleToggleRole = () => {
    const nextRole = currentRole === 'client' ? 'vendeur' : 'client';
    setCurrentRole(nextRole);

    if (typeof window !== 'undefined') {
      localStorage.setItem('novakorax_active_role', nextRole);
      window.dispatchEvent(new CustomEvent('novakorax_role_switched', { detail: nextRole }));
      window.dispatchEvent(new Event('storage'));
    }

    if (nextRole === 'vendeur') {
      toast.success("🏪 Mode Vendeur Actif : Atelier Boutique & Gestion des Stocks");
    } else {
      toast.info("🛍️ Mode Client Actif : Marketplace & Explorer la Collection");
    }

    if (onRoleChange) {
      onRoleChange(nextRole);
    }
  };

  return (
    <button
      onClick={handleToggleRole}
      className={`px-3.5 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 shadow-md hover:scale-[1.02] ${
        currentRole === 'vendeur'
          ? 'bg-gradient-to-r from-[#FF7A00]/20 to-[var(--accent-primary)]/20 border-[#FF7A00] text-[#FF7A00] shadow-[0_0_12px_rgba(255,122,0,0.3)]'
          : 'bg-[var(--accent-primary)]/10 border-[var(--accent-border)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/20 shadow-[0_0_12px_var(--accent-glow)]'
      }`}
      title="Basculer instantanément de profil en 1 clic"
    >
      {currentRole === 'vendeur' ? (
        <>
          <Store size={15} className="text-[#FF7A00]" />
          <span>Profil Vendeur</span>
          <Repeat size={12} className="text-slate-400" />
        </>
      ) : (
        <>
          <ShoppingBag size={15} className="text-[#00E5FF]" />
          <span>Profil Client</span>
          <Repeat size={12} className="text-slate-400" />
        </>
      )}
    </button>
  );
}
