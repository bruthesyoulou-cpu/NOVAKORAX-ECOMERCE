'use client';

import React, { useState, useEffect } from 'react';
import { X, Settings, Navigation, Volume2, Moon, Sun, Palette, Check, Loader2 } from 'lucide-react';
import { triggerHapticClick, triggerHapticSuccess } from '@/utils/haptic';
import { useDeliverySettings, DeliverySettings } from '@/hooks/useDeliverySettings';
import { toast } from 'sonner';

type DeliverySettingsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const ACCENT_COLORS = [
  { name: 'Or Solaire', value: '#D4AF37', border: 'border-[#D4AF37]' },
  { name: 'Cyan Néo-Futuriste', value: '#00F0FF', border: 'border-[#00F0FF]' },
  { name: 'Pourpre Impérial', value: '#9D00FF', border: 'border-[#9D00FF]' },
  { name: 'Vert Émeraude', value: '#10B981', border: 'border-[#10B981]' },
  { name: 'Rouge Rubis', value: '#EF4444', border: 'border-[#EF4444]' },
  { name: 'Argent Platine', value: '#E2E8F0', border: 'border-[#E2E8F0]' },
  { name: 'Bronze Ambré', value: '#F59E0B', border: 'border-[#F59E0B]' }
];

export default function DeliverySettingsModal({
  isOpen,
  onClose
}: DeliverySettingsModalProps) {
  const { settings, saveSettings, playBeep, isLoading } = useDeliverySettings();

  const [localSettings, setLocalSettings] = useState<DeliverySettings>({
    gpsApp: 'google_maps',
    alertVolume: 0.8,
    theme: 'dark',
    accentColor: '#00F0FF'
  });

  const [isSaving, setIsSaving] = useState(false);

  // Synchroniser avec les paramètres chargés
  useEffect(() => {
    if (!isLoading) {
      setLocalSettings(settings);
    }
  }, [settings, isLoading, isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    triggerHapticClick();

    try {
      await saveSettings(localSettings);
      triggerHapticSuccess();
      toast.success("Paramètres livreur enregistrés et synchronisés avec succès !");
      onClose();
    } catch (error) {
      toast.error("Erreur lors de la sauvegarde des paramètres.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setLocalSettings(prev => ({ ...prev, alertVolume: newVolume }));
    // Jouer un bip de test au volume choisi pour donner un retour sonore
    playBeep(newVolume);
  };

  const handleAccentChange = (color: string) => {
    triggerHapticClick();
    setLocalSettings(prev => ({ ...prev, accentColor: color }));
    // Appliquer temporairement pour prévisualisation
    document.documentElement.style.setProperty('--accent-primary', color);
  };

  const handleThemeChange = (theme: 'light' | 'dark') => {
    triggerHapticClick();
    setLocalSettings(prev => ({ ...prev, theme }));
    
    // Appliquer temporairement pour prévisualisation
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-sm rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_40px_rgba(0,229,255,0.25)] overflow-hidden flex flex-col text-slate-100">
        
        {/* En-tête */}
        <div className="p-4 border-b border-white/10 bg-black/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <Settings size={18} />
            <h4 className="text-xs font-black uppercase tracking-wider">Réglages Livreur</h4>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {isLoading ? (
          <div className="p-10 flex flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-cyan-400" size={24} />
            <p className="text-xs font-mono text-slate-400">Chargement des préférences...</p>
          </div>
        ) : (
          /* Corps */
          <div className="p-5 space-y-5">
            {/* Sélection GPS */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
                <Navigation size={12} className="text-cyan-400" /> Application de Navigation
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { triggerHapticClick(); setLocalSettings(prev => ({ ...prev, gpsApp: 'google_maps' })); }}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${localSettings.gpsApp === 'google_maps' ? 'bg-[#00F0FF]/20 border-[#00F0FF] text-[#00F0FF]' : 'bg-white/5 border-white/5 text-slate-400'}`}
                >
                  Google Maps 🗺️
                </button>
                <button
                  type="button"
                  onClick={() => { triggerHapticClick(); setLocalSettings(prev => ({ ...prev, gpsApp: 'waze' })); }}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${localSettings.gpsApp === 'waze' ? 'bg-amber-500/20 border-amber-500/30 text-amber-300' : 'bg-white/5 border-white/5 text-slate-400'}`}
                >
                  Waze 🚗
                </button>
              </div>
            </div>

            {/* Volume de notification */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
                  <Volume2 size={12} className="text-cyan-400" /> Volume des alertes courses
                </label>
                <span className="text-xs font-mono font-bold text-cyan-400">{Math.round(localSettings.alertVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={localSettings.alertVolume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-full accent-[#00F0FF] cursor-pointer"
              />
            </div>

            {/* Choix du Thème */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
                Thème d'affichage
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleThemeChange('dark')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${localSettings.theme === 'dark' ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300' : 'bg-white/5 border-white/5 text-slate-400'}`}
                >
                  <Moon size={14} /> Sombre
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeChange('light')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${localSettings.theme === 'light' ? 'bg-amber-500/20 border-amber-500/30 text-amber-500' : 'bg-white/5 border-white/5 text-slate-400'}`}
                >
                  <Sun size={14} /> Clair
                </button>
              </div>
            </div>

            {/* Couleur d'Accentuation (7 couleurs Novakorax complètes) */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
                <Palette size={12} className="text-cyan-400" /> Couleur d'Accent (7 teintes)
              </label>
              <div className="grid grid-cols-7 gap-1.5 py-1">
                {ACCENT_COLORS.map((color) => {
                  const isActive = localSettings.accentColor === color.value;
                  return (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => handleAccentChange(color.value)}
                      className={`w-9 h-9 rounded-full border transition-all cursor-pointer flex items-center justify-center shrink-0 ${isActive ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-75 hover:opacity-100'}`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    >
                      {isActive && <Check size={14} className="text-slate-950 font-black drop-shadow" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bouton de sauvegarde */}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 hover:opacity-95 disabled:opacity-50 transition-all cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Synchronisation...
                </>
              ) : (
                'Enregistrer les préférences'
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
