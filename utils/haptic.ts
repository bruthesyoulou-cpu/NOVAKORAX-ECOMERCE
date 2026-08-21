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

/**
 * Vibration brève de réussite (ex: ajout panier, validation)
 */
export function triggerHapticSuccess() {
  triggerHaptic(20);
}

/**
 * Vibration double pour signalement d'erreur ou d'échec
 */
export function triggerHapticError() {
  if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([50, 40, 50]);
    } catch (e) {
      // Échec silencieux
    }
  }
}

/**
 * Vibration d'avertissement ou de warning
 */
export function triggerHapticWarning() {
  triggerHaptic(35);
}

/**
 * Micro-vibration de clic sur un bouton
 */
export function triggerHapticClick() {
  triggerHaptic(10);
}

