/**
 * Utilitaire de retours tactiles haptiques via navigator.vibrate
 * Déclenche une micro-vibration sur mobile sans bloquer le fil d'exécution.
 */
export function triggerHaptic(duration = 20) {
  if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(duration);
    } catch (e) {
      // Échec silencieux si le navigateur bloque les vibrations
    }
  }
}
