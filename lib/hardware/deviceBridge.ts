/**
 * 📱 AGENT MATÉRIEL & DEVICE BRIDGE — NOVAKORAX
 * Architecture de séparation stricte : Capacités Passives (0 friction) vs Capacités Actives (Permission JIT)
 */

export type SoundType = 'scan_success' | 'alert' | 'click' | 'payment_success' | 'nfc_beep' | 'biometric_success';
export type HapticPattern = 'light' | 'success' | 'warning' | 'error' | 'heavy';

export interface HardwareCapabilities {
  // Passives (Sans permission requise)
  isOnline: boolean;
  networkType: string;
  batteryLevel: number | null;
  isCharging: boolean | null;
  prefersDarkTheme: boolean;
  systemLanguage: string;
  hapticsSupported: boolean;
  audioSupported: boolean;
  nativeShareSupported: boolean;

  // Actives (Soumises à permission ou support matériel spécifique)
  nfcSupported: boolean;
  biometricsSupported: boolean;
  bluetoothSupported: boolean;
  wakeLockActive: boolean;
  pushNotificationsSupported: boolean;
  notificationPermissionState: NotificationPermission | 'unsupported';
  deviceId: string;
}

let activeWakeLock: any = null;
let audioContextInstance: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioContextInstance) {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      audioContextInstance = new AudioCtx();
    }
  }
  if (audioContextInstance && audioContextInstance.state === 'suspended') {
    audioContextInstance.resume().catch(() => {});
  }
  return audioContextInstance;
}

// ============================================================================
// 1. CAPACITÉS PASSIVES (SANS PERMISSION)
// ============================================================================

/**
 * 🔊 1.1 Synthétiseur Web Audio API Pur (Zéro dépendance de fichier) - 0 Latence
 */
export const playSystemTone = async (type: 'nfc_beep' | 'biometric_success' | 'alert' | 'haptic_click', volume = 0.4) => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') await ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // Anticiper le RangeError sur iOS/WebKit
    gain.gain.setValueAtTime(Math.max(0.0001, volume), ctx.currentTime);
    
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'nfc_beep':
        // Fréquence précise : NFC = 880Hz
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.start(now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
        osc.stop(now + 0.16);
        break;

      case 'biometric_success':
        // Fréquence précise : Biométrie = 1046Hz
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046, now);
        osc.start(now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.stop(now + 0.21);
        break;

      case 'alert':
        // Fréquence précise : Alerte = 440Hz
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.start(now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.3);
        osc.stop(now + 0.31);
        break;

      case 'haptic_click':
        // Fréquence précise : Clic = 220Hz
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.start(now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.stop(now + 0.06);
        break;
    }
  } catch (err) {
    console.warn('[AudioSynthesizer] Erreur:', err);
  }
};

/**
 * Backward compatibility pour les anciens modules (MainDashboardHub, etc.)
 */
export const playAppSound = (type: any, volume = 0.3) => {
  let mappedType: 'nfc_beep' | 'biometric_success' | 'alert' | 'haptic_click' = 'haptic_click';
  if (type === 'nfc_beep' || type === 'scan_success') mappedType = 'nfc_beep';
  if (type === 'biometric_success' || type === 'payment_success') mappedType = 'biometric_success';
  if (type === 'alert') mappedType = 'alert';
  return playSystemTone(mappedType, volume);
};

/**
 * 📳 1.2 Retours Haptiques (Micro-vibrations 20ms)
 */
export function triggerHaptic(pattern: HapticPattern = 'light'): void {
  if (typeof window === 'undefined' || !('vibrate' in navigator)) return;
  try {
    switch (pattern) {
      case 'light':
        navigator.vibrate(20);
        break;
      case 'success':
        navigator.vibrate([20, 40, 25]);
        break;
      case 'warning':
        navigator.vibrate([40, 60, 40]);
        break;
      case 'error':
        navigator.vibrate([50, 60, 50, 60, 80]);
        break;
      case 'heavy':
        navigator.vibrate(80);
        break;
    }
  } catch (_) {}
}

/**
 * 🔗 1.3 Partage Natif Sans Permission (Web Share API)
 */
export async function triggerNativeShare(data: { title: string; text: string; url?: string }): Promise<boolean> {
  if (typeof window !== 'undefined' && navigator.share) {
    try {
      await navigator.share(data);
      return true;
    } catch (_) {
      return false;
    }
  }
  return false;
}

/**
 * 📊 1.4 Diagnostic Matériel Global Passif & Actif
 */
export async function getHardwareCapabilities(): Promise<HardwareCapabilities> {
  const isBrowser = typeof window !== 'undefined';
  const isOnline = isBrowser ? navigator.onLine : true;
  const hapticsSupported = isBrowser && 'vibrate' in navigator;
  const audioSupported = isBrowser && ('AudioContext' in window || 'webkitAudioContext' in window);
  const nativeShareSupported = isBrowser && 'share' in navigator;
  const prefersDarkTheme = isBrowser && window.matchMedia ? !window.matchMedia('(prefers-color-scheme: light)').matches : true;
  const systemLanguage = isBrowser && navigator.language ? navigator.language.split('-')[0].toLowerCase() : 'fr';

  const nfcSupported = isBrowser && 'NDEFReader' in window;
  const biometricsSupported = isBrowser && 'PublicKeyCredential' in window;
  const bluetoothSupported = isBrowser && 'bluetooth' in navigator;
  const pushNotificationsSupported = isBrowser && 'Notification' in window;
  const notificationPermissionState = pushNotificationsSupported ? Notification.permission : 'unsupported';

  let batteryLevel: number | null = null;
  let isCharging: boolean | null = null;
  let networkType = 'Standard';

  if (isBrowser) {
    try {
      if ('getBattery' in navigator) {
        const battery = await (navigator as any).getBattery();
        batteryLevel = Math.round(battery.level * 100);
        isCharging = battery.charging;
      }
    } catch (_) {}

    const nav = navigator as any;
    if (nav.connection) {
      networkType = nav.connection.effectiveType || nav.connection.type || 'Haut Débit';
    }
  }

  let deviceId = 'device-guest-001';
  if (isBrowser) {
    deviceId = localStorage.getItem('novakorax_device_id') || '';
    if (!deviceId) {
      deviceId = 'NKX-DEV-' + Math.random().toString(36).substring(2, 9).toUpperCase();
      localStorage.setItem('novakorax_device_id', deviceId);
    }
  }

  return {
    isOnline,
    networkType,
    batteryLevel,
    isCharging,
    prefersDarkTheme,
    systemLanguage,
    hapticsSupported,
    audioSupported,
    nativeShareSupported,
    nfcSupported,
    biometricsSupported,
    bluetoothSupported,
    wakeLockActive: activeWakeLock !== null,
    pushNotificationsSupported,
    notificationPermissionState,
    deviceId
  };
}

// ============================================================================
// 2. CAPACITÉS ACTIVES (PERMISSION & CONSENTEMENT REQUIS)
// ============================================================================

/**
 * 🔔 2.1 Notifications Push
 */
export async function sendPushAlert(title: string, message: string, options?: NotificationOptions): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  try {
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm === 'granted') {
      new Notification(title, { body: message, icon: '/favicon.ico', ...options });
      return true;
    }
    return false;
  } catch (_) {
    return false;
  }
}

/**
 * 💡 2.2 Screen Wake Lock (Maintien d'écran)
 */
export async function toggleScreenWakeLock(enable: boolean): Promise<boolean> {
  if (typeof window === 'undefined' || !('wakeLock' in navigator)) return false;
  try {
    if (enable) {
      if (!activeWakeLock) {
        activeWakeLock = await (navigator as any).wakeLock.request('screen');
        activeWakeLock.addEventListener('release', () => { activeWakeLock = null; });
      }
      return true;
    } else {
      if (activeWakeLock) {
        await activeWakeLock.release();
        activeWakeLock = null;
      }
      return false;
    }
  } catch (_) {
    activeWakeLock = null;
    return false;
  }
}

/**
 * 📻 2.3 Lecture NFC Active (NTAG213)
 */
export async function scanNfcTagOnce(): Promise<{ success: boolean; serialNumber?: string; tagUid?: string; error?: string }> {
  if (typeof window === 'undefined' || !('NDEFReader' in window)) {
    return { success: false, error: 'Web NFC non supporté sur ce navigateur (Android Chrome requis).' };
  }

  try {
    const ndef = new (window as any).NDEFReader();
    await ndef.scan();

    return new Promise((resolve) => {
      ndef.addEventListener('reading', ({ serialNumber, message }: any) => {
        let tagData = '';
        for (const record of message.records) {
          const textDecoder = new TextDecoder(record.encoding);
          tagData += textDecoder.decode(record.data);
        }
        resolve({
          success: true,
          tagUid: serialNumber || 'NFC-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
          serialNumber: tagData || 'NKX-CERT-AUTONOMOUS',
        });
      }, { once: true });

      ndef.addEventListener('readingerror', () => {
        resolve({ success: false, error: 'Erreur lors de la lecture du tag NFC physique.' });
      }, { once: true });
    });
  } catch (err: any) {
    return { success: false, error: err.message || 'Permission NFC refusée ou annulée.' };
  }
}

/**
 * 🔄 Synchronisation de la télémétrie matérielle vers l'API
 */
export async function syncHardwareTelemetry(userId?: string): Promise<void> {
  try {
    const caps = await getHardwareCapabilities();
    if (typeof window !== 'undefined' && navigator.onLine) {
      fetch('/api/sentinel/report-and-heal', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: caps.deviceId,
          userId: userId || null,
          nfcSupported: caps.nfcSupported,
          bluetoothConnected: caps.bluetoothSupported,
          audioEnabled: caps.audioSupported,
          hapticsEnabled: caps.hapticsSupported,
          batteryLevel: caps.batteryLevel,
          networkType: caps.networkType,
        }),
      }).catch(() => {});
    }
  } catch (_) {}
}

export const getHardwareStatus = getHardwareCapabilities;
