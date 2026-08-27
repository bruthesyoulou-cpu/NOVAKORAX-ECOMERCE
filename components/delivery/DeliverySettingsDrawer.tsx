'use client';

import React, { useState, useEffect } from 'react';
import { X, Settings, Navigation, Volume2, Moon, Sun, Palette, Check } from 'lucide-react';
import { triggerHapticClick, triggerHapticSuccess } from '@/utils/haptic';
import { useAccentColor } from '@/hooks/useAccentColor';
import { toast } from 'sonner';

type DeliverySettingsDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function DeliverySettingsDrawer({
  isOpen,
  onClose
}: DeliverySettingsDrawerProps) {
  const [gpsApp, setGpsApp] = useState<'google_maps' | 'waze'>('google_maps');
  const [volume, setVolume] = useState(80);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const { accentColor, setAccentColor } = useAccentColor();

  const accentColors = [
    { name: 'Cyan (Default)', value: '#00E5FF', class: 'bg-[#00E5FF]' },
    { name: 'Orange', value: '#FF7A00', class: 'bg-[#FF7A00]' },
    { name: 'Emerald', value: '#10B981', class: 'bg-[#10B981]' },
    { name: 'Purple', value: '#A855F7', class: 'bg-[#A855F7]' }
  ];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedGps = localStorage.getItem('novakorax_delivery_gps_app') as any;
      if (savedGps) setGpsApp(savedGps);

      const savedVol = localStorage.getItem('novakorax_delivery_volume');
      if (savedVol) setVolume(Number(savedVol));

      const isLight = document.documentElement.classList.contains('light');
      setTheme(isLight ? 'light' : 'dark');
    }
  }, [isOpen]);

  const handleSave = () => {
    triggerHapticClick();
    if (typeof window !== 'undefined') {
      localStorage.setItem('novakorax_delivery_gps_app', gpsApp);
      localStorage.setItem('novakorax_delivery_volume', String(volume));
      
      // Appliquer le thème
      if (theme === 'light') {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      }
    }
    triggerHapticSuccess();
    toast.success("Paramètres enregistrés avec succès !");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-sm rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_40px_rgba(0,229,255,0.25)] overflow-hidden flex flex-col">
        
        {/* En-tête */}
        <div className="p-4 border-b border-white/10 bg-black/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <Settings size={18} />
            <h4 className="text-xs font-black uppercase tracking-wider">Paramètres Livreur</h4>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Corps */}
        <div className="p-5 space-y-5">
          {/* Sélection GPS */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
              <Navigation size={12} /> Navigation par Défaut
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { triggerHapticClick(); setGpsApp('google_maps'); }}
                className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${gpsApp === 'google_maps' ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF]' : 'bg-white/5 border-white/5 text-slate-400'}`}
              >
                Google Maps 🗺️
              </button>
              <button
                type="button"
                onClick={() => { triggerHapticClick(); setGpsApp('waze'); }}
                className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${gpsApp === 'waze' ? 'bg-amber-500/20 border-amber-500/30 text-amber-300' : 'bg-white/5 border-white/5 text-slate-400'}`}
              >
                Waze 🚗
              </button>
            </div>
          </div>

          {/* Volume de notification */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
                <Volume2 size={12} /> Volume des Alertes
              </label>
              <span className="text-xs font-mono font-bold text-cyan-400">{volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-[#00E5FF]"
            />
          </div>

          {/* Choix du Thème */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
              Thème & Affichage
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { triggerHapticClick(); setTheme('dark'); }}
                className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${theme === 'dark' ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300' : 'bg-white/5 border-white/5 text-slate-400'}`}
              >
                <Moon size={14} /> Sombre
              </button>
              <button
                type="button"
                onClick={() => { triggerHapticClick(); setTheme('light'); }}
                className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${theme === 'light' ? 'bg-amber-500/20 border-amber-500/30 text-amber-500' : 'bg-white/5 border-white/5 text-slate-400'}`}
              >
                <Sun size={14} /> Clair
              </button>
            </div>
          </div>

          {/* Couleur d'Accentuation */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
              <Palette size={12} /> Couleur d'Accent
            </label>
            <div className="flex gap-3 justify-center py-1">
              {accentColors.map((color) => {
                const isActive = accentColor === color.value;
                return (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => { triggerHapticClick(); setAccentColor(color.value); }}
                    className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${color.class} ${isActive ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60'}`}
                    title={color.name}
                  >
                    {isActive && <Check size={14} className="text-slate-900 font-black" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleSave}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 hover:opacity-95 transition-all cursor-pointer"
          >
            Enregistrer
          </button>
        </div>

      </div>
    </div>
  );
}
