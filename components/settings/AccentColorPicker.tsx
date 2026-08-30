'use client';

import React from 'react';
import { toast } from 'sonner';
import { Palette, Check } from 'lucide-react';
import { useAccentColor } from '@/hooks/useAccentColor';
import { supabase } from '@/utils/supabaseClient';

export const ACCENT_COLORS = [
  { name: 'Or Solaire', hex: '#D4AF37' },
  { name: 'Cyan Néo-Futuriste', hex: '#00F0FF' },
  { name: 'Pourpre Impérial', hex: '#9D00FF' },
  { name: 'Vert Émeraude', hex: '#10B981' },
  { name: 'Rouge Rubis', hex: '#EF4444' },
  { name: 'Argent Platine', hex: '#E2E8F0' },
  { name: 'Bronze Ambré', hex: '#F59E0B' }
];

export function applyAccentToDOM(hex: string) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--accent-primary', hex);
  root.style.setProperty('--accent-glow', `${hex}55`);
  root.style.setProperty('--accent-border', `${hex}66`);
  root.style.setProperty('--app-accent', hex);

  if (typeof window !== 'undefined') {
    localStorage.setItem('nkx_accent_color', hex);
    localStorage.setItem('nkx_user_accent_color', hex);
    localStorage.setItem('novakorax_accent', hex);
    window.dispatchEvent(new CustomEvent('nkx_accent_color_changed', { detail: hex }));
  }
}

export default function AccentColorPicker() {
  const { previewAccentColor, setAccentColor } = useAccentColor();

  const handleSelectColor = async (colorObj: typeof ACCENT_COLORS[0]) => {
    // 1. Injection immédiate sur :root
    applyAccentToDOM(colorObj.hex);
    setAccentColor(colorObj.hex);

    // 2. Persistance distante Supabase
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        await supabase.from('user_device_preferences').upsert({
          user_id: user.id,
          accent_color: colorObj.hex,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });
      }
    } catch (_) {}

    toast.success(`🎨 Teinte "${colorObj.name}" appliquée instantanément !`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-slate-300">
        <Palette size={16} className="text-[var(--accent-primary)]" />
        <span className="text-xs font-bold uppercase tracking-wider font-mono">Accentuation (7 Couleurs)</span>
      </div>
      
      <div className="flex flex-wrap gap-2.5">
        {ACCENT_COLORS.map((c) => {
          const isSelected = previewAccentColor === c.hex;
          return (
            <button
              key={c.hex}
              onClick={() => handleSelectColor(c)}
              className={`w-9 h-9 rounded-xl border-2 transition-all cursor-pointer hover:scale-110 flex items-center justify-center ${
                isSelected 
                  ? 'border-white scale-110 shadow-[0_0_15px_var(--accent-glow)]' 
                  : 'border-white/10 hover:border-white/40'
              }`}
              style={{ backgroundColor: c.hex }}
              title={c.name}
            >
              {isSelected && <Check size={14} className="text-white drop-shadow-md" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

