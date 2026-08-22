/**
 * 📱 AGENT MATÉRIEL & DEVICE BRIDGE — NOVAKORAX
 * Contrôle des composants physiques : Audio, Retours Haptiques, Notifications, Wake Lock & Capteurs
 */

export type SoundType = 'scan_success' | 'alert' | 'click' | 'payment_success' | 'nfc_beep';
export type HapticPattern = 'light' | 'success' | 'warning' | 'error' | 'heavy';

export interface HardwareStatus {
  nfcSupported: boolean;
  bluetoothSupported: boolean;
  audioEnabled: boolean;
  hapticsEnabled: boolean;
  wakeLockActive: boolean;
  batteryLevel: number | null;
  isCharging: boolean | null;
  networkType: string;
  isOnline: boolean;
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

/**
 * 🔊 1. AUDIO & SONS D'INTERFACE (Synthétiseur Web Audio API Pur)
 * Génère des sonorités futuristes haute couture sans dépendance de fichiers externes.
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
        // Double bip futuriste haute fréquence (1200Hz -> 1800Hz)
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

      case 'payment_success': {
        // Accord majeur triomphal (Do-Mi-Sol-Do)
        const freqs = [523.25, 659.25, 783.99, 1046.50];
        freqs.forEach((f, index) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, ctx.currentTime + index * 0.08);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + index * 0.08);
          osc.stop(ctx.currentTime + index * 0.08 + 0.25);
        });
        break;
      }

      case 'alert': {
        // Tonalité d'avertissement grave et modulée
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
        // Clic feutré court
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
  } catch (err) {
    console.debug('[Hardware Bridge] Audio non disponible ou bloqué par le navigateur:', err);
  }
}

/**
 * 📳 2. RETOURS HAPTIQUES (Micro-Vibrations Réactives)
 */
export function triggerHaptic(pattern: HapticPattern = 'light'): void {
  if (typeof window === 'undefined' || !('vibrate' in navigator)) return;

  try {
    switch (pattern) {
      case 'light':
        navigator.vibrate(12);
        break;
      case 'success':
        navigator.vibrate([18, 50, 24]);
        break;
      case 'warning':
        navigator.vibrate([40, 60, 40]);
        break;
      case 'error':
        navigator.vibrate([60, 80, 60, 80, 100]);
        break;
      case 'heavy':
        navigator.vibrate(80);
        break;
    }
  } catch (err) {
    console.debug('[Hardware Bridge] Haptics non supporté:', err);
  }
}

/**
 * 🔔 3. NOTIFICATIONS PUSH NAVIGATEUR
 */
export async function sendPushAlert(
  title: string, 
  message: string, 
  options?: NotificationOptions
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  try {
    let permission = Notification.permission;
    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }

    if (permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options,
      });
      return true;
    }
    return false;
  } catch (err) {
    console.debug('[Hardware Bridge] Échec notification push:', err);
    return false;
  }
}

/**
 * 💡 4. MAINTIEN D'ÉCRAN ACTIF (Screen Wake Lock API)
 */
export async function toggleScreenWakeLock(enable: boolean): Promise<boolean> {
  if (typeof window === 'undefined' || !('wakeLock' in navigator)) {
    return false;
  }

  try {
    if (enable) {
      if (!activeWakeLock) {
        activeWakeLock = await (navigator as any).wakeLock.request('screen');
        activeWakeLock.addEventListener('release', () => {
          activeWakeLock = null;
        });
      }
      return true;
    } else {
      if (activeWakeLock) {
        await activeWakeLock.release();
        activeWakeLock = null;
      }
      return false;
    }
  } catch (err) {
    console.debug('[Hardware Bridge] Erreur Wake Lock:', err);
    activeWakeLock = null;
    return false;
  }
}

/**
 * 📊 5. STATUT MATÉRIEL & TÉLÉMÉTRIE GLOBALE
 */
export async function getHardwareStatus(): Promise<HardwareStatus> {
  const isBrowser = typeof window !== 'undefined';
  const isOnline = isBrowser ? navigator.onLine : true;
  const nfcSupported = isBrowser && 'NDEFReader' in window;
  const bluetoothSupported = isBrowser && 'bluetooth' in navigator;
  const hapticsEnabled = isBrowser && 'vibrate' in navigator;
  const audioEnabled = isBrowser && ('AudioContext' in window || 'webkitAudioContext' in window);
  
  let batteryLevel: number | null = null;
  let isCharging: boolean | null = null;
  let networkType = 'Inconnu';

  if (isBrowser) {
    // Batterie
    try {
      if ('getBattery' in navigator) {
        const battery = await (navigator as any).getBattery();
        batteryLevel = Math.round(battery.level * 100);
        isCharging = battery.charging;
      }
    } catch (_) {}

    // Réseau
    const nav = navigator as any;
    if (nav.connection) {
      networkType = nav.connection.effectiveType || nav.connection.type || 'Standard';
    } else {
      networkType = isOnline ? 'Connecté' : 'Hors-ligne';
    }
  }

  // Génération / Récupération du Device ID local
  let deviceId = 'device-guest-001';
  if (isBrowser) {
    deviceId = localStorage.getItem('novakorax_device_id') || '';
    if (!deviceId) {
      deviceId = 'NKX-DEV-' + Math.random().toString(36).substring(2, 9).toUpperCase();
      localStorage.setItem('novakorax_device_id', deviceId);
    }
  }

  return {
    nfcSupported,
    bluetoothSupported,
    audioEnabled,
    hapticsEnabled,
    wakeLockActive: activeWakeLock !== null,
    batteryLevel,
    isCharging,
    networkType,
    isOnline,
    deviceId
  };
}

/**
 * 🔄 Synchronisation silencieuse de la télémétrie vers Supabase
 */
export async function syncHardwareTelemetry(userId?: string): Promise<void> {
  try {
    const status = await getHardwareStatus();
    if (typeof window !== 'undefined' && navigator.onLine) {
      fetch('/api/sentinel/report-and-heal', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: status.deviceId,
          userId: userId || null,
          nfcSupported: status.nfcSupported,
          bluetoothConnected: status.bluetoothSupported,
          audioEnabled: status.audioEnabled,
          hapticsEnabled: status.hapticsEnabled,
          batteryLevel: status.batteryLevel,
          networkType: status.networkType,
        }),
      }).catch(() => {});
    }
  } catch (err) {
    console.debug('[Hardware Bridge] Télémetrie silencieuse différée:', err);
  }
}
