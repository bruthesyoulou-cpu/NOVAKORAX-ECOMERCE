'use client';

import { toast } from 'sonner';
import { Palette } from 'lucide-react';
import { useAccentColor } from '@/hooks/useAccentColor';

const ACCENT_COLORS = [
  { name: 'Or Solaire', hex: '#D4AF37' },
  { name: 'Cyan Néo-Futuriste', hex: '#00F0FF' },
  { name: 'Pourpre Impérial', hex: '#9D00FF' },
  { name: 'Vert Émeraude', hex: '#10B981' },
  { name: 'Rouge Rubis', hex: '#EF4444' },
  { name: 'Argent Platine', hex: '#E2E8F0' },
  { name: 'Bronze Ambré', hex: '#F59E0B' }
];

export default function AccentColorPicker() {
  const { previewAccentColor, setAccentColor } = useAccentColor();

  const handleSelectColor = (colorObj: typeof ACCENT_COLORS[0]) => {
    setAccentColor(colorObj.hex);
    toast.success(`🎨 Teinte "${colorObj.name}" appliquée en prévisualisation directe !`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-slate-300">
        <Palette size={16} className="text-cyan-400" />
        <span className="text-xs font-bold uppercase tracking-wider font-mono">Accentuation (7 Couleurs)</span>
      </div>
      
      <div className="flex flex-wrap gap-2.5">
        {ACCENT_COLORS.map((c) => (
          <button
            key={c.hex}
            onClick={() => handleSelectColor(c)}
            className={`w-9 h-9 rounded-xl border-2 transition-all cursor-pointer hover:scale-110 flex items-center justify-center ${
              previewAccentColor === c.hex ? 'border-white scale-110 shadow-[0_0_12px_rgba(255,255,255,0.4)]' : 'border-white/10'
            }`}
            style={{ backgroundColor: c.hex }}
            title={c.name}
          />
        ))}
      </div>
    </div>
  );
}
