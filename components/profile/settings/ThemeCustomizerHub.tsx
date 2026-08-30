'use client';

import { toast } from 'sonner';
import { Palette, Sun, Moon, Sparkles } from 'lucide-react';
import { useGlobalSettings } from './GlobalAppSettingsContext';

export default function ThemeCustomizerHub() {
  const { accentColor, setAccentColor, isDarkMode, toggleDarkMode } = useGlobalSettings() as any;

  const colors = [
    { name: 'Orange Korax', hex: '#FF7A00' },
    { name: 'Cyan Néon', hex: '#00E5FF' },
    { name: 'Or Solaire', hex: '#F59E0B' },
    { name: 'Vert Émeraude', hex: '#10B981' },
    { name: 'Violet Cyber', hex: '#8B5CF6' },
    { name: 'Rose Magenta', hex: '#EC4899' },
    { name: 'Bleu Royal', hex: '#3B82F6' },
  ];

  const seasonalThemes = [
    { id: 'ramadan', label: '🌙 Thème Ramadan', color: '#10B981' },
    { id: 'noel', label: '🎄 Thème Noël', color: '#EF4444' },
    { id: 'blackfriday', label: '🔥 Black Friday', color: '#000000' },
  ];

  const handleApplyColor = (hex: string, name: string) => {
    setAccentColor(hex);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty('--accent-primary', hex);
      root.style.setProperty('--accent-glow', `${hex}55`);
      root.style.setProperty('--accent-border', `${hex}66`);
      root.style.setProperty('--app-accent', hex);
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_accent_color', hex);
      localStorage.setItem('nkx_user_accent_color', hex);
      localStorage.setItem('novakorax_accent', hex);
      window.dispatchEvent(new CustomEvent('nkx_accent_color_changed', { detail: hex }));
    }
    toast.success(`🎨 Palette d'accent "${name}" appliquée instantanément !`);
  };

  const handleApplySeasonal = (label: string, hex: string) => {
    setAccentColor(hex);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty('--accent-primary', hex);
      root.style.setProperty('--accent-glow', `${hex}55`);
      root.style.setProperty('--accent-border', `${hex}66`);
      root.style.setProperty('--app-accent', hex);
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_accent_color', hex);
      localStorage.setItem('nkx_user_accent_color', hex);
      localStorage.setItem('novakorax_accent', hex);
      window.dispatchEvent(new CustomEvent('nkx_accent_color_changed', { detail: hex }));
    }
    toast.success(`✨ Thème événementiel "${label}" activé par l'IA Master !`);
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-400 border border-orange-500/30">
            <Palette size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Thème d'Accent & Apparence Globale</h4>
            <p className="text-xs text-slate-400">Personnalisez les couleurs et basculez instantanément.</p>
          </div>
        </div>

        <button
          onClick={() => {
            toggleDarkMode();
            toast.success(isDarkMode ? "☀️ Mode Clair activé !" : "🌙 Mode Sombre activé !");
          }}
          className="px-4 py-2 rounded-xl border border-orange-500/30 bg-orange-500/10 text-orange-400 text-xs font-bold flex items-center gap-2 hover:bg-orange-500/20 transition-all cursor-pointer"
        >
          {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          <span>{isDarkMode ? "Mode Clair" : "Mode Sombre"}</span>
        </button>
      </div>

      {/* 7 Couleurs Dynamiques */}
      <div className="space-y-3">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Palette de 7 Couleurs d'Accent</h5>
        <div className="flex flex-wrap gap-3">
          {colors.map((c) => (
            <button
              key={c.hex}
              onClick={() => handleApplyColor(c.hex, c.name)}
              className={`w-10 h-10 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-center hover:scale-110 shadow-lg ${
                accentColor === c.hex ? 'border-white scale-110 shadow-[0_0_15px_' + c.hex + ']' : 'border-white/20'
              }`}
              style={{ backgroundColor: c.hex }}
              title={c.name}
            />
          ))}
        </div>
      </div>

      {/* Thèmes Saisonniers IA */}
      <div className="space-y-3 pt-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Thèmes Événementiels (Propositions IA Master)</h5>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {seasonalThemes.map((st) => (
            <button
              key={st.id}
              onClick={() => handleApplySeasonal(st.label, st.color)}
              className={`p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 bg-black/20 border-white/10 hover:border-orange-500/50 text-slate-300`}
            >
              <Sparkles size={14} />
              <span>{st.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}