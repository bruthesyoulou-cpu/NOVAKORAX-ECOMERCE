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
 * 🔊 1.1 Audio d'interface Web Audio API Pur (Zéro dépendance de fichier)
 */
export function playAppSound(type: SoundType, volume: number = 0.3): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(Math.max(0.01, Math.min(volume, 1.0)), ctx.currentTime);
    gainNode.connect(ctx.destination);

    switch (type) {
      case 'scan_success':
      case 'nfc_beep': {
        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1200, ctx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.12);
        osc1.connect(gainNode);
        osc1.start();
        osc1.stop(ctx.currentTime + 0.15);

        setTimeout(() => {
          if (!ctx) return;
          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(2400, ctx.currentTime);
          osc2.connect(gainNode);
          osc2.start();
          osc2.stop(ctx.currentTime + 0.1);
        }, 120);
        break;
      }

      case 'payment_success':
      case 'biometric_success': {
        const freqs = [523.25, 659.25, 783.99, 1046.50];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, ctx.currentTime + idx * 0.08);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + idx * 0.08);
          osc.stop(ctx.currentTime + idx * 0.08 + 0.25);
        });
        break;
      }

      case 'alert': {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(220, ctx.currentTime + 0.25);
        osc.connect(gainNode);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
        break;
      }

      case 'click':
      default: {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.04);
        osc.connect(gainNode);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
        break;
      }
    }
  } catch (_) {}
}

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
