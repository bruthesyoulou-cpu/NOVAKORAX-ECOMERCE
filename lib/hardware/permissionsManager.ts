/**
 * 🛡️ GESTIONNAIRE CENTRALISÉ DES DEMANDES D'AUTORISATIONS MATÉRIELLES
 * Architecture progressive On-Demand / Just-In-Time (JIT)
 */

export type PermissionType = 'geolocation' | 'camera' | 'microphone' | 'nfc' | 'wakelock';
export type PermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export class PermissionsManager {
  /**
   * Vérifie l'état actuel d'une permission sans la solliciter
   */
  static async checkPermission(type: PermissionType): Promise<PermissionState> {
    if (typeof window === 'undefined') return 'unsupported';

    // Wake Lock et NFC n'ont pas d'entrée standard de query dans navigator.permissions dans tous les navigateurs
    if (type === 'wakelock') {
      return 'wakeLock' in navigator ? 'prompt' : 'unsupported';
    }
    if (type === 'nfc') {
      return 'NDEFReader' in window ? 'prompt' : 'unsupported';
    }

    try {
      if (navigator.permissions && navigator.permissions.query) {
        // Correction pour 'camera' et 'microphone' qui requièrent un cast ou un nom valide
        const name = type as PermissionName;
        const status = await navigator.permissions.query({ name });
        return status.state as PermissionState;
      }
      return 'prompt';
    } catch (e) {
      return 'prompt';
    }
  }

  /**
   * Sollicite l'accès au GPS (Géolocalisation)
   */
  static async requestGPS(): Promise<{ state: PermissionState; coords?: GeolocationCoordinates; error?: string }> {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      return { state: 'unsupported', error: 'Géolocalisation non supportée par votre appareil.' };
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({ state: 'granted', coords: position.coords });
        },
        (error) => {
          let errorMsg = 'Accès au GPS refusé.';
          if (error.code === error.PERMISSION_DENIED) errorMsg = 'Permission GPS refusée par l\'utilisateur.';
          else if (error.code === error.POSITION_UNAVAILABLE) errorMsg = 'Position GPS indisponible.';
          else if (error.code === error.TIMEOUT) errorMsg = 'Délai d\'attente GPS dépassé.';
          resolve({ state: 'denied', error: errorMsg });
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }

  /**
   * Sollicite l'accès à la Caméra
   */
  static async requestCamera(): Promise<{ state: PermissionState; stream?: MediaStream; error?: string }> {
    if (typeof window === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return { state: 'unsupported', error: 'Accès caméra non supporté.' };
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      return { state: 'granted', stream };
    } catch (err: any) {
      return { state: 'denied', error: err.message || 'Permission Caméra refusée.' };
    }
  }

  /**
   * Sollicite l'accès au Microphone
   */
  static async requestMicrophone(): Promise<{ state: PermissionState; stream?: MediaStream; error?: string }> {
    if (typeof window === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return { state: 'unsupported', error: 'Accès microphone non supporté.' };
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return { state: 'granted', stream };
    } catch (err: any) {
      return { state: 'denied', error: err.message || 'Permission Microphone refusée.' };
    }
  }

  /**
   * Sollicite l'accès au NFC
   */
  static async requestNFC(): Promise<{ state: PermissionState; error?: string }> {
    if (typeof window === 'undefined' || !('NDEFReader' in window)) {
      return { state: 'unsupported', error: 'NFC non supporté (Android Chrome requis).' };
    }

    try {
      const ndef = new (window as any).NDEFReader();
      // On déclenche un scan court pour forcer l'OS à demander la permission NFC à l'utilisateur
      await ndef.scan();
      return { state: 'granted' };
    } catch (err: any) {
      return { state: 'denied', error: err.message || 'Permission NFC refusée.' };
    }
  }

  /**
   * Active ou désactive le Screen Wake Lock (maintien de l'écran éveillé)
   */
  static async requestWakeLock(enable: boolean): Promise<{ state: PermissionState; error?: string }> {
    if (typeof window === 'undefined' || !('wakeLock' in navigator)) {
      return { state: 'unsupported', error: 'Wake Lock non supporté.' };
    }

    try {
      if (enable) {
        await (navigator as any).wakeLock.request('screen');
        return { state: 'granted' };
      }
      return { state: 'prompt' };
    } catch (err: any) {
      return { state: 'denied', error: err.message || 'Échec de l\'activation du Wake Lock.' };
    }
  }
}
