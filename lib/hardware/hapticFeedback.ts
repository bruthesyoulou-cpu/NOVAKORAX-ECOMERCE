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

// --- RÉTROCOMPATIBILITÉ ---
export const triggerHaptic = (pattern?: string) => {
  if (pattern === 'success') triggerHapticSuccess();
  else if (pattern === 'warning' || pattern === 'error') triggerHapticAlert();
  else if (pattern === 'heavy') triggerHapticAlert();
  else triggerHapticStandard();
};

export const HapticFeedback = {
  impact: triggerHapticStandard,
  success: triggerHapticSuccess,
  error: triggerHapticAlert,
  trigger: triggerHaptic
};
