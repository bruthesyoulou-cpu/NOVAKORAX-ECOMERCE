'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Palette, Moon, Sun, Monitor, CheckCircle2, ShieldAlert, Sparkles, RefreshCcw } from 'lucide-react';

type SystemThemeManagerProps = {
  isDarkMode: boolean;
};

export default function SystemThemeManager({ isDarkMode }: SystemThemeManagerProps) {
  const [accentColor, setAccentColor] = useState<string>('cyan');
  const [themeMode, setThemeMode] = useState<'dark' | 'light' | 'custom'>('dark');
  const [eventMode, setEventMode] = useState<string>('none');
  const [previewActive, setPreviewActive] = useState<boolean>(false);

  const colors = [
    { id: 'cyan', name: 'Bleu Cyan Cyber', hex: '#00E5FF' },
    { id: 'orange', name: 'Orange Solaire', hex: '#FF7A00' },
    { id: 'red', name: 'Rouge Alerte', hex: '#EF4444' },
    { id: 'green', name: 'Vert Émeraude', hex: '#10B981' },
    { id: 'purple', name: 'Violet Royal', hex: '#8B5CF6' },
    { id: 'yellow', name: 'Jaune Or', hex: '#F59E0B' },
    { id: 'black', name: 'Noir Eclipse', hex: '#111827' }
  ];

  useEffect(() => {
    const savedAccent = localStorage.getItem('novakorax_accent_color');
    const savedTheme = localStorage.getItem('novakorax_theme_mode');
    const savedEvent = localStorage.getItem('novakorax_event_mode');
    if (savedAccent) setAccentColor(savedAccent);
    if (savedTheme) setThemeMode(savedTheme as any);
    if (savedEvent) setEventMode(savedEvent);
  }, []);

  const handleSaveThemeSettings = () => {
    localStorage.setItem('novakorax_accent_color', accentColor);
    localStorage.setItem('novakorax_theme_mode', themeMode);
    localStorage.setItem('novakorax_event_mode', eventMode);
    
    // Déclenchement d'un événement global pour synchroniser mobile et desktop instantanément
    window.dispatchEvent(new Event('storage'));

    toast.success("✨ IA Master : Thème global et couleurs d'accent appliqués sur l'ensemble de l'app !");
  };

  const handleTogglePreview = () => {
    setPreviewActive(!previewActive);
    toast.info(previewActive ? "Aperçu en direct désactivé." : "🔍 Aperçu en direct activé par l'IA Master.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-purple-500/25 text-[#00E5FF] border border-[#00E5FF]/30">
            <Palette size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Thème Global & Couleurs d'Accent Admin</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 uppercase border border-purple-500/30">
                Sécurité Exclusive Admin 🛡️
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Personnalisez l'identité visuelle de l'écosystème NOVAKORAX en temps réel.
            </p>
          </div>
        </div>

        <button
          onClick={handleTogglePreview}
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-bold uppercase tracking-wider cursor-pointer transition-all flex items-center gap-2"
        >
          <Sparkles size={15} className="text-[#00E5FF]" />
          <span>{previewActive ? 'Masquer Aperçu' : 'Prévisualisation Instantanée'}</span>
        </button>
      </div>

      {/* 1. Sélection des 7 couleurs d'accent */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
          1. Couleur d'Accent (7 choix exclusifs Admin)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {colors.map((c) => {
            const isSelected = accentColor === c.id;
            return (
              <div
                key={c.id}
                onClick={() => setAccentColor(c.id)}
                className={`p-3 rounded-2xl border cursor-pointer transition-all flex flex-col items-center gap-2 text-center ${
                  isSelected 
                    ? 'bg-white/10 border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)] scale-105' 
                    : 'bg-black/30 border-white/10 hover:bg-black/50 text-slate-400'
                }`}
              >
                <div className="w-8 h-8 rounded-full shadow-md border border-white/20" style={{ backgroundColor: c.hex }} />
                <span className="text-[10px] font-bold uppercase">{c.name}</span>
                {isSelected && <CheckCircle2 size={14} className="text-[#00E5FF]" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Changement de Thème Global */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
          2. Mode de Thème Global
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div
            onClick={() => setThemeMode('light')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
              themeMode === 'light' ? 'bg-[#00E5FF]/10 border-[#00E5FF] text-white' : 'bg-black/30 border-white/10 text-slate-400'
            }`}
          >
            <Sun size={20} className="text-amber-400" />
            <div>
              <h5 className="text-xs font-bold text-white uppercase">Thème Clair</h5>
              <p className="text-[10px] text-slate-400">Minimaliste et épuré.</p>
            </div>
          </div>

          <div
            onClick={() => setThemeMode('dark')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
              themeMode === 'dark' ? 'bg-[#00E5FF]/10 border-[#00E5FF] text-white' : 'bg-black/30 border-white/10 text-slate-400'
            }`}
          >
            <Moon size={20} className="text-[#00E5FF]" />
            <div>
              <h5 className="text-xs font-bold text-white uppercase">Thème Sombre</h5>
              <p className="text-[10px] text-slate-400">Moderne et reposant.</p>
            </div>
          </div>

          <div
            onClick={() => setThemeMode('custom')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
              themeMode === 'custom' ? 'bg-[#00E5FF]/10 border-[#00E5FF] text-white' : 'bg-black/30 border-white/10 text-slate-400'
            }`}
          >
            <Palette size={20} className="text-[#FF7A00]" />
            <div>
              <h5 className="text-xs font-bold text-white uppercase">Thème Personnalisé</h5>
              <p className="text-[10px] text-slate-400">Lié à l'accent choisi.</p>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Mode Événementiel */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
          3. Mode Événementiel (Période Spéciale)
        </label>
        <select
          value={eventMode}
          onChange={(e) => setEventMode(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl border border-white/10 bg-black/40 text-sm text-white focus:border-[#00E5FF] outline-none font-mono"
        >
          <option value="none">Standard (Aucun événement actif)</option>
          <option value="summer">☀️ Drop Summer / Été 2026</option>
          <option value="ramadan">🌙 Ramadan / Fêtes Solidaires</option>
          <option value="noel">🎄 Noël & Fin d'Année</option>
          <option value="cyber">⚡ Cyberpunk / Tech Week</option>
        </select>
      </div>

      {/* Bouton Enregistrer */}
      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
        <p className="text-[10px] text-purple-300 font-mono">
          🤖 Supervisé par IA Master Heaven Terrence & IA Market.
        </p>
        <button
          onClick={handleSaveThemeSettings}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl hover:opacity-95 transition-all cursor-pointer flex items-center gap-2"
        >
          <CheckCircle2 size={16} /> Enregistrer et Appliquer
        </button>
      </div>

    </div>
  );
}