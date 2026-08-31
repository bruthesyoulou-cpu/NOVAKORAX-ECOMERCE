'use client';

import React from 'react';
import { toast } from 'sonner';
import { Palette, Check } from 'lucide-react';
import { useAccentColor } from '@/hooks/useAccentColor';
import { supabase } from '@/utils/supabaseClient';

// ✅ Table de mapping HEX → RGBA calibrés (alignée avec ACCENT_MAP de GlobalAppProvider)
const GLOW_MAP: Record<string, string> = {
  '#00F0FF': 'rgba(0,240,255,0.25)',
  '#FF7900': 'rgba(255,121,0,0.25)',
  '#9D00FF': 'rgba(157,0,255,0.25)',
  '#10B981': 'rgba(16,185,129,0.25)',
  '#D4AF37': 'rgba(212,175,55,0.25)',
  '#EF4444': 'rgba(239,68,68,0.25)',
  '#F59E0B': 'rgba(245,158,11,0.25)',
  '#E2E8F0': 'rgba(226,232,240,0.25)',
};
const BORDER_MAP: Record<string, string> = {
  '#00F0FF': 'rgba(0,240,255,0.4)',
  '#FF7900': 'rgba(255,121,0,0.4)',
  '#9D00FF': 'rgba(157,0,255,0.4)',
  '#10B981': 'rgba(16,185,129,0.4)',
  '#D4AF37': 'rgba(212,175,55,0.4)',
  '#EF4444': 'rgba(239,68,68,0.4)',
  '#F59E0B': 'rgba(245,158,11,0.4)',
  '#E2E8F0': 'rgba(226,232,240,0.4)',
};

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
  const glow   = GLOW_MAP[hex]   || `rgba(0,240,255,0.25)`;
  const border = BORDER_MAP[hex] || `rgba(0,240,255,0.4)`;

  root.style.setProperty('--accent-primary', hex);
  root.style.setProperty('--accent-glow',    glow);
  root.style.setProperty('--accent-border',  border);
  root.style.setProperty('--app-accent',     hex);

  if (typeof window !== 'undefined') {
    localStorage.setItem('nkx_accent_color',      hex);
    localStorage.setItem('nkx_user_accent_color', hex);
    localStorage.setItem('novakorax_accent',      hex);
    // Événements : nouvel event nkx-accent-changed (mission) + ancien pour rétrocompat
    window.dispatchEvent(new CustomEvent('nkx-accent-changed',       { detail: hex }));
    window.dispatchEvent(new CustomEvent('nkx_accent_color_changed', { detail: hex }));
    window.dispatchEvent(new CustomEvent('novakorax_accent_changed', { detail: hex }));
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

