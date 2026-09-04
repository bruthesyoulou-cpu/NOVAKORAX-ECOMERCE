'use client';

/**
 * Moteur Haptique Universel (Vibrations Physiques)
 */

export const triggerHapticStandard = () => {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(15);
  }
};

export const triggerHapticSuccess = () => {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate([30, 50, 30]);
  }
};

export const triggerHapticAlert = () => {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate([100, 50, 100]);
  }
};
