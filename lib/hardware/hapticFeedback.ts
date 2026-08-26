/**
 * 📳 MOTEUR DE VIBRATIONS CONTEXTUELLES & RETOURS HAPTIQUES
 * Utilise l'API Vibration (navigator.vibrate) avec des durées optimisées pour l'ergonomie mobile.
 */

export type HapticType = 'selection' | 'purchase' | 'success' | 'warning' | 'error' | 'heavy';

export class HapticFeedback {
  /**
   * Déclenche une vibration correspondant au type d'interaction
   */
  static trigger(type: HapticType): boolean {
    if (typeof window === 'undefined' || !('vibrate' in navigator)) {
      return false;
    }

    try {
      switch (type) {
        case 'selection':
          // Micro-impulsion ultra-courte de 15ms pour un effet tactile sec (clic de bouton)
          navigator.vibrate(15);
          break;

        case 'purchase':
          // Double pulsation distincte pour la confirmation d'un achat
          navigator.vibrate([30, 50, 30]);
          break;

        case 'success':
          // Retour positif agréable
          navigator.vibrate([20, 30, 25]);
          break;

        case 'warning':
          // Double impulsion moyenne
          navigator.vibrate([40, 50, 40]);
          break;

        case 'error':
          // Série saccadée de vibrations pour signaler un problème ou refus
          navigator.vibrate([60, 45, 60, 45, 80]);
          break;

        case 'heavy':
          // Vibration lourde de 80ms pour des actions critiques
          navigator.vibrate(80);
          break;
      }
      return true;
    } catch (e) {
      return false;
    }
  }
}
