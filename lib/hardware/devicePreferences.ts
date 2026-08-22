/**
 * 📱 AGENT MATÉRIEL : GESTIONNAIRE DE PRÉFÉRENCES NATIVES & PERMISSIONS JUST-IN-TIME
 * Détection automatique, mémoire locale et bascule douce vers modes de secours.
 */

export type PermissionType = 'notifications' | 'location' | 'nfc' | 'camera';
export type PermissionState = 'default' | 'granted' | 'denied';

export interface DevicePreferences {
  deviceFingerprint: string;
  systemLanguage: string;
  systemTheme: 'dark' | 'light';
  audioSoundEnabled: boolean;
  hapticVibrationEnabled: boolean;
  notificationPermission: PermissionState;
  locationPermission: PermissionState;
  nfcPermission: PermissionState;
  wakeLockEnabled: boolean;
}

const STORAGE_KEY = 'novakorax_device_preferences_v1';

/**
 * 🔍 1. Détection automatique des paramètres natifs de l'appareil (Sans permission)
 */
export function getNativeSystemTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches 
    ? 'light' 
    : 'dark';
}

export function getNativeSystemLanguage(): string {
  if (typeof window === 'undefined' || !navigator.language) return 'fr';
  const lang = navigator.language.split('-')[0].toLowerCase();
  return ['fr', 'en', 'es', 'pt'].includes(lang) ? lang : 'fr';
}

export function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') return 'server-renderer';
  let fp = localStorage.getItem('novakorax_device_fp');
  if (!fp) {
    const screenInfo = `${window.screen.width}x${window.screen.height}`;
    const rand = Math.random().toString(36).substring(2, 9);
    fp = `NKX-FP-${screenInfo}-${rand}`.toUpperCase();
    localStorage.setItem('novakorax_device_fp', fp);
  }
  return fp;
}

/**
 * 📦 2. Chargement des préférences locales (avec fallback détection native)
 */
export function loadDevicePreferences(): DevicePreferences {
  if (typeof window === 'undefined') {
    return {
      deviceFingerprint: 'server-renderer',
      systemLanguage: 'fr',
      systemTheme: 'dark',
      audioSoundEnabled: true,
      hapticVibrationEnabled: true,
      notificationPermission: 'default',
      locationPermission: 'default',
      nfcPermission: 'default',
      wakeLockEnabled: false,
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (_) {}

  // Initialisation par défaut basée sur l'OS
  const initial: DevicePreferences = {
    deviceFingerprint: getDeviceFingerprint(),
    systemLanguage: getNativeSystemLanguage(),
    systemTheme: getNativeSystemTheme(),
    audioSoundEnabled: true,
    hapticVibrationEnabled: true,
    notificationPermission: 'Notification' in window ? (Notification.permission as PermissionState) : 'denied',
    locationPermission: 'default',
    nfcPermission: 'NDEFReader' in window ? 'default' : 'denied',
    wakeLockEnabled: false,
  };

  saveDevicePreferences(initial);
  return initial;
}

/**
 * 💾 3. Sauvegarde locale et synchronisation en arrière-plan vers Supabase
 */
export function saveDevicePreferences(prefs: DevicePreferences, userId?: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    
    // Synchro tâche de fond non bloquante
    if (navigator.onLine) {
      fetch('/api/device-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...prefs,
          userId: userId || null,
        }),
      }).catch(() => {});
    }
  } catch (_) {}
}

/**
 * 🛡️ 4. Gestionnaire de Permissions Just-in-Time (JIT) avec fallback gracieux
 */
export async function requestJITPermission(type: PermissionType): Promise<{
  granted: boolean;
  state: PermissionState;
  fallbackNeeded: boolean;
}> {
  if (typeof window === 'undefined') {
    return { granted: false, state: 'denied', fallbackNeeded: true };
  }

  try {
    switch (type) {
      case 'notifications': {
        if (!('Notification' in window)) {
          return { granted: false, state: 'denied', fallbackNeeded: true };
        }
        const perm = await Notification.requestPermission();
        const state = perm as PermissionState;
        return { granted: perm === 'granted', state, fallbackNeeded: perm !== 'granted' };
      }

      case 'location': {
        if (!('geolocation' in navigator)) {
          return { granted: false, state: 'denied', fallbackNeeded: true };
        }
        return new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            () => resolve({ granted: true, state: 'granted', fallbackNeeded: false }),
            (err) => {
              const state = err.code === 1 ? 'denied' : 'default';
              resolve({ granted: false, state, fallbackNeeded: true });
            },
            { timeout: 8000, enableHighAccuracy: true }
          );
        });
      }

      case 'nfc': {
        if (!('NDEFReader' in window)) {
          return { granted: false, state: 'denied', fallbackNeeded: true };
        }
        try {
          const ndef = new (window as any).NDEFReader();
          await ndef.scan();
          return { granted: true, state: 'granted', fallbackNeeded: false };
        } catch (err: any) {
          return { granted: false, state: 'denied', fallbackNeeded: true };
        }
      }

      case 'camera': {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          return { granted: false, state: 'denied', fallbackNeeded: true };
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          stream.getTracks().forEach((track) => track.stop());
          return { granted: true, state: 'granted', fallbackNeeded: false };
        } catch (_) {
          return { granted: false, state: 'denied', fallbackNeeded: true };
        }
      }

      default:
        return { granted: false, state: 'denied', fallbackNeeded: true };
    }
  } catch (err) {
    return { granted: false, state: 'denied', fallbackNeeded: true };
  }
}
