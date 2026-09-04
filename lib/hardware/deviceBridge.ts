'use client';

import { supabase } from '@/utils/supabaseClient';

/**
 * Pont Matériel Unifié (Device Bridge)
 * Synchronise les capacités matérielles locales avec la base de données (Migration 101).
 */

export const syncDeviceDiagnostics = async () => {
  if (typeof window === 'undefined') return;

  try {
    const capabilities = {
      haptic: 'vibrate' in navigator,
      nfc: 'NDEFReader' in window,
      audio: 'AudioContext' in window || 'webkitAudioContext' in (window as any),
      biometrics: window.PublicKeyCredential !== undefined,
      fileSystem: 'showSaveFilePicker' in window
    };
    
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData?.session?.user;
    
    if (user) {
      // RPC Souveraine avec ZÉRO .catch()
      const { error } = await supabase.rpc('sync_device_diagnostics', {
        p_user_id: user.id,
        p_capabilities: capabilities
      });
      
      if (error) {
        console.warn("Échec de synchronisation matérielle:", error.message);
      }
    }
  } catch (err) {
    // Échec silencieux pour ne pas bloquer l'UX
  }
};
