'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  loadDevicePreferences, 
  saveDevicePreferences, 
  DevicePreferences, 
  requestJITPermission, 
  PermissionType 
} from '@/lib/hardware/devicePreferences';
import { 
  playAppSound, 
  triggerHaptic, 
  toggleScreenWakeLock 
} from '@/lib/hardware/deviceBridge';
import { toast } from 'sonner';

export function useDeviceSystemPreferences(userId?: string) {
  const [preferences, setPreferences] = useState<DevicePreferences>({
    deviceFingerprint: 'init',
    systemLanguage: 'fr',
    systemTheme: 'dark',
    audioSoundEnabled: true,
    hapticVibrationEnabled: true,
    notificationPermission: 'default',
    locationPermission: 'default',
    nfcPermission: 'default',
    wakeLockEnabled: false,
  });

  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Chargement initial sur le client
  useEffect(() => {
    const loaded = loadDevicePreferences();
    setPreferences(loaded);
    setIsLoaded(true);

    // Écouteur de changement de thème natif au niveau de l'OS
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
      const handleThemeChange = (e: MediaQueryListEvent) => {
        const autoTheme: 'dark' | 'light' = e.matches ? 'light' : 'dark';
        setPreferences((prev) => {
          const updated: DevicePreferences = { ...prev, systemTheme: (autoTheme as 'dark' | 'light') };
          saveDevicePreferences(updated, userId);
          return updated;
        });
      };
      mediaQuery.addEventListener('change', handleThemeChange);
      return () => mediaQuery.removeEventListener('change', handleThemeChange);
    }
  }, [userId]);

  // 2. Bascule du Thème
  const setTheme = useCallback((theme: 'dark' | 'light') => {
    setPreferences((prev) => {
      const updated = { ...prev, systemTheme: theme };
      saveDevicePreferences(updated, userId);
      return updated;
    });
    triggerHaptic('light');
    if (preferences.audioSoundEnabled) playAppSound('click', 0.2);
  }, [preferences.audioSoundEnabled, userId]);

  // 3. Bascule de la Langue
  const setLanguage = useCallback((lang: string) => {
    setPreferences((prev) => {
      const updated = { ...prev, systemLanguage: lang };
      saveDevicePreferences(updated, userId);
      return updated;
    });
    triggerHaptic('light');
    toast.success(`Langue définie sur : ${lang.toUpperCase()}`);
  }, [userId]);

  // 4. Toggle Son
  const toggleSound = useCallback(() => {
    setPreferences((prev) => {
      const nextSound = !prev.audioSoundEnabled;
      const updated = { ...prev, audioSoundEnabled: nextSound };
      saveDevicePreferences(updated, userId);
      if (nextSound) playAppSound('scan_success', 0.25);
      toast.info(nextSound ? "🔊 Sons d'interface activés" : "🔇 Mode silencieux activé");
      return updated;
    });
    triggerHaptic('light');
  }, [userId]);

  // 5. Toggle Haptique
  const toggleHaptics = useCallback(() => {
    setPreferences((prev) => {
      const nextHaptics = !prev.hapticVibrationEnabled;
      const updated = { ...prev, hapticVibrationEnabled: nextHaptics };
      saveDevicePreferences(updated, userId);
      if (nextHaptics) triggerHaptic('success');
      toast.info(nextHaptics ? "📳 Vibrations haptiques activées" : "📴 Vibrations désactivées");
      return updated;
    });
  }, [userId]);

  // 6. Toggle Screen Wake Lock
  const toggleWakeLock = useCallback(async (enable: boolean) => {
    const success = await toggleScreenWakeLock(enable);
    setPreferences((prev) => {
      const updated = { ...prev, wakeLockEnabled: success };
      saveDevicePreferences(updated, userId);
      return updated;
    });
    if (success) {
      toast.success("💡 Maintien d'écran (Wake Lock) ACTIVÉ");
    } else {
      toast.info("🌙 Maintien d'écran DÉSACTIVÉ");
    }
  }, [userId]);

  // 7. Demande de permission JIT
  const requestPermission = useCallback(async (type: PermissionType) => {
    const res = await requestJITPermission(type);
    setPreferences((prev) => {
      const updated = { ...prev };
      if (type === 'notifications') updated.notificationPermission = res.state;
      if (type === 'location') updated.locationPermission = res.state;
      if (type === 'nfc') updated.nfcPermission = res.state;
      saveDevicePreferences(updated, userId);
      return updated;
    });
    return res;
  }, [userId]);

  return {
    preferences,
    isLoaded,
    setTheme,
    setLanguage,
    toggleSound,
    toggleHaptics,
    toggleWakeLock,
    requestPermission,
  };
}

export default useDeviceSystemPreferences;
