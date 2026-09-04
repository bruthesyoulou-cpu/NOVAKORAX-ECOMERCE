'use client';

import { supabase } from '@/utils/supabaseClient';
import { playSystemTone as synthTone } from './audioSynthesizer';
import { triggerHaptic } from './hapticFeedback';

/**
 * Pont Matériel Unifié (Device Bridge)
 */

export const syncDeviceDiagnostics = async () => {
  if (typeof window === 'undefined') return;

  try {
    const capabilities = {
      haptic: 'vibrate' in navigator,
      nfc: 'NDEFReader' in window,
      audio: 'AudioContext' in window || 'webkitAudioContext' in (window as any),
      biometrics: window.PublicKeyCredential !== undefined,
      fileSystem: 'showSaveFilePicker' in window,
      wakeLockActive: typeof navigator !== 'undefined' && 'wakeLock' in navigator
    };
    
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData?.session?.user;
    
    if (user) {
      const { error } = await supabase.rpc('sync_device_diagnostics', {
        p_user_id: user.id,
        p_capabilities: capabilities
      });
      if (error) console.warn("Échec de synchronisation matérielle:", error.message);
    }
  } catch (err) {}
};

// --- RÉTROCOMPATIBILITÉ ET ALIAS POUR LES 14 COMPOSANTS EXISTANTS ---
export const playSystemTone = synthTone;
export const playAppSound = (type: string = 'success', volume: number = 0.5) => synthTone(type, volume);
export { triggerHaptic };
export const sendPushAlert = async (title?: string, body?: string): Promise<boolean> => { return true; }; // Bouchon notification push native
export const syncHardwareTelemetry = syncDeviceDiagnostics;

export const toggleScreenWakeLock = async (enable: boolean): Promise<boolean> => {
  try {
    if (typeof window !== 'undefined' && 'wakeLock' in navigator) {
      if (enable) {
        await (navigator as any).wakeLock.request('screen');
        return true;
      }
    }
  } catch (err) {}
  return false;
};

export type HardwareCapabilities = {
  haptic: boolean;
  audio: boolean;
  nfc: boolean;
  biometrics: boolean;
  fileSystem: boolean;
  wakeLockActive: boolean;
  biometricsSupported: boolean;
  nfcSupported: boolean;
  bluetoothSupported: boolean;
  batteryLevel: number | null;
  networkType: string | null;
  isOnline: boolean;
  deviceId: string;
};

export const getHardwareCapabilities = (): HardwareCapabilities => {
  if (typeof window === 'undefined') return { haptic: false, audio: false, nfc: false, biometrics: false, fileSystem: false, wakeLockActive: false, biometricsSupported: false, nfcSupported: false, bluetoothSupported: false, batteryLevel: null, networkType: null, isOnline: false, deviceId: '' };
  
  return {
    haptic: 'vibrate' in navigator,
    audio: 'AudioContext' in window || 'webkitAudioContext' in (window as any),
    nfc: 'NDEFReader' in window,
    biometrics: window.PublicKeyCredential !== undefined,
    fileSystem: 'showSaveFilePicker' in window,
    wakeLockActive: typeof navigator !== 'undefined' && 'wakeLock' in navigator,
    biometricsSupported: window.PublicKeyCredential !== undefined,
    nfcSupported: 'NDEFReader' in window,
    bluetoothSupported: (navigator as any).bluetooth !== undefined,
    batteryLevel: 100, // Fake for demo
    networkType: (navigator as any).connection?.type || 'wifi',
    isOnline: navigator.onLine,
    deviceId: 'NKX-DEVICE-' + Math.floor(Math.random()*10000)
  };
};

export const triggerNativeShare = async (data: any): Promise<boolean> => {
  if (typeof window !== 'undefined' && navigator.share) {
    try {
      await navigator.share(data);
      return true;
    } catch (err) {}
  }
  return false;
};
