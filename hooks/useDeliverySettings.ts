'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';

export type DeliverySettings = {
  gpsApp: 'google_maps' | 'waze';
  alertVolume: number; // 0.0 to 1.0
  theme: 'light' | 'dark';
  accentColor: string;
};

const DEFAULT_SETTINGS: DeliverySettings = {
  gpsApp: 'google_maps',
  alertVolume: 0.8,
  theme: 'dark',
  accentColor: '#00F0FF', // Cyan Néo-Futuriste
};

export function useDeliverySettings() {
  const [settings, setSettings] = useState<DeliverySettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // Charger les paramètres depuis LocalStorage et Supabase
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const loadSettings = async () => {
      // 1. Lire depuis le LocalStorage
      const localData = localStorage.getItem('nkx_delivery_settings');
      let loadedSettings = DEFAULT_SETTINGS;

      if (localData) {
        try {
          loadedSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(localData) };
        } catch (e) {
          console.error("Erreur lors de la lecture des préférences locales :", e);
        }
      }

      setSettings(loadedSettings);
      applyThemeAndAccent(loadedSettings.theme, loadedSettings.accentColor);
      setIsLoading(false);

      // 2. Tenter de synchroniser avec Supabase si l'utilisateur est connecté
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('user_device_preferences')
            .select('preferences')
            .eq('user_id', user.id)
            .eq('device_fingerprint', 'default_delivery_hub')
            .maybeSingle();

          if (data && data.preferences) {
            const remoteSettings = data.preferences as DeliverySettings;
            const mergedSettings = { ...loadedSettings, ...remoteSettings };
            setSettings(mergedSettings);
            localStorage.setItem('nkx_delivery_settings', JSON.stringify(mergedSettings));
            applyThemeAndAccent(mergedSettings.theme, mergedSettings.accentColor);
          }
        }
      } catch (err) {
        console.warn("Échec du chargement des préférences distantes Supabase :", err);
      }
    };

    loadSettings();
  }, []);

  // Appliquer le thème et l'accent sur le document
  const applyThemeAndAccent = (theme: 'light' | 'dark', accentColor: string) => {
    if (typeof document === 'undefined') return;

    // Appliquer le thème
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }

    // Appliquer la couleur d'accentuation CSS
    document.documentElement.style.setProperty('--accent-primary', accentColor);
  };

  // Jouer un bip sonore de test synthétique via Web Audio API
  const playBeep = (volume: number = settings.alertVolume) => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // Pitch : La note A5

      // Appliquer le volume
      gain.gain.setValueAtTime(volume * 0.5, ctx.currentTime); // 0.5 max pour protéger les oreilles

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      // Durée courte : 80ms
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      console.warn("L'AudioContext n'a pas pu être démarré :", e);
    }
  };

  // Sauvegarder les paramètres
  const saveSettings = async (newSettings: DeliverySettings) => {
    setSettings(newSettings);
    applyThemeAndAccent(newSettings.theme, newSettings.accentColor);

    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_delivery_settings', JSON.stringify(newSettings));
    }

    // Sauvegarder en base de données Supabase
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('user_device_preferences')
          .upsert({
            user_id: user.id,
            device_fingerprint: 'default_delivery_hub',
            preferences: newSettings,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'user_id,device_fingerprint'
          });
      }
    } catch (err) {
      console.warn("Échec de la sauvegarde distante Supabase :", err);
    }
  };

  // Ouvrir un itinéraire avec l'application GPS préférée
  const openNavigation = (lat: number | string, lng: number | string, address?: string) => {
    triggerHapticClick();
    let url = '';

    if (settings.gpsApp === 'waze') {
      // Waze préfère les coordonnées numériques
      url = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
    } else {
      // Google Maps
      if (lat && lng && Number(lat) !== 0) {
        url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      } else if (address) {
        url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
      } else {
        url = `https://www.google.com/maps`;
      }
    }

    window.open(url, '_blank');
  };

  return {
    settings,
    saveSettings,
    playBeep,
    openNavigation,
    isLoading
  };
}
