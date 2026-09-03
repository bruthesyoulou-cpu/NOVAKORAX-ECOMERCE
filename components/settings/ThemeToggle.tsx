'use client';

import { toast } from 'sonner';
import { Sun, Moon } from 'lucide-react';
import { useGlobalApp } from '@/providers/GlobalAppProvider';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useGlobalApp();
  const isDarkMode = theme === 'dark';

  return (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-black/40 border border-white/10">
      <div className="space-y-1">
        <h4 className="text-xs font-bold uppercase text-white font-mono">Contraste & Apparence</h4>
        <p className="text-[11px] text-slate-400">Basculez entre le Mode Sombre Luxe et le Mode Clair haute lisibilité.</p>
      </div>

      <button
        onClick={toggleTheme}
        className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
      >
        {isDarkMode ? (
          <>
            <Sun size={14} className="text-amber-400" />
            <span>Mode Clair</span>
          </>
        ) : (
          <>
            <Moon size={14} className="text-purple-400" />
            <span>Mode Sombre</span>
          </>
        )}
      </button>
    </div>
  );
}
