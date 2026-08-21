'use client';

import { useTheme } from './ThemeProvider';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`p-2 rounded-xl border transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center shadow-md ${
        theme === 'dark'
          ? 'border-white/10 bg-black/40 text-amber-400 hover:bg-black/60 shadow-black/40'
          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 shadow-slate-200'
      }`}
      title={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
    >
      <div className="relative w-5 h-5 flex items-center justify-center transition-transform duration-500 rotate-0 dark:rotate-180">
        {theme === 'dark' ? (
          <Sun className="w-4 h-4 text-amber-400 animate-pulse" />
        ) : (
          <Moon className="w-4 h-4 text-slate-700" />
        )}
      </div>
    </button>
  );
}
