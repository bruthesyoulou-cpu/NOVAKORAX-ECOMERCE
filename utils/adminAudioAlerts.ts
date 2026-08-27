/**
 * Synthétiseur de Sonneries Admin — Web Audio API
 * Génère des sons distincts et agréables directement dans le navigateur
 * sans aucun fichier audio externe.
 */

export type AlertType = 'new_order' | 'kyc_submission' | 'incident' | 'message' | 'sync_success';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  // Débloquer le contexte audio si suspendu (politique autoplay)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/** Utilitaire : jouer une note avec enveloppe ADSR */
function playTone(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.4
) {
  const osc  = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type            = type;
  osc.frequency.value = frequency;

  // Récupérer le volume des alertes du livreur depuis localStorage
  let volumeMultiplier = 0.8;
  if (typeof window !== 'undefined') {
    try {
      const savedSettings = localStorage.getItem('nkx_delivery_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed && typeof parsed.alertVolume === 'number') {
          volumeMultiplier = parsed.alertVolume;
        }
      }
    } catch (e) {}
  }

  const adjustedGain = gainPeak * volumeMultiplier;

  // Enveloppe : Attack → Sustain → Release
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(adjustedGain, startTime + 0.05);
  gain.gain.setValueAtTime(adjustedGain, startTime + duration - 0.1);
  gain.gain.linearRampToValueAtTime(0, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration);
}

/** Utilitaire : jouer un arpège à partir d'une liste de fréquences */
function playArpeggio(
  ctx: AudioContext,
  notes: number[],
  noteDuration = 0.18,
  gap = 0.05,
  type: OscillatorType = 'sine',
  gainPeak = 0.35
) {
  notes.forEach((freq, i) => {
    playTone(ctx, freq, ctx.currentTime + i * (noteDuration + gap), noteDuration, type, gainPeak);
  });
}


// =========================================================================
// 1. SONNERIE : NOUVELLE COMMANDE (Carillon ascendant joyeux — Do Majeur)
// =========================================================================
export function playNewOrderAlert() {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    // Accord de Do Majeur ascendant : Do-Mi-Sol-Do
    playArpeggio(ctx, [523, 659, 784, 1047], 0.20, 0.04, 'sine', 0.4);
  } catch (e) {
    console.warn('[AudioAlert] Erreur nouvelle commande:', e);
  }
}


// =========================================================================
// 2. SONNERIE : SOUMISSION KYC (Notification douce — deux tons successifs)
// =========================================================================
export function playKycSubmissionAlert() {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    // Deux tons : La4 → Si4 (notification positive)
    playTone(ctx, 440, ctx.currentTime,        0.25, 'sine', 0.3);
    playTone(ctx, 494, ctx.currentTime + 0.30, 0.35, 'sine', 0.35);
  } catch (e) {
    console.warn('[AudioAlert] Erreur KYC:', e);
  }
}


// =========================================================================
// 3. SONNERIE : INCIDENT / LITIGE (Tonalité d'alerte urgente — triple bip)
// =========================================================================
export function playIncidentAlert() {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    // Triple bip d'urgence descendant : Si5 → Sol#5 → Mi5
    [0, 0.32, 0.64].forEach((delay) => {
      playTone(ctx, 987, ctx.currentTime + delay,        0.18, 'square', 0.25);
      playTone(ctx, 830, ctx.currentTime + delay + 0.09, 0.12, 'square', 0.20);
    });
  } catch (e) {
    console.warn('[AudioAlert] Erreur incident:', e);
  }
}


// =========================================================================
// 4. SONNERIE : NOUVEAU MESSAGE IN-APP (Ton discret — pop bulle)
// =========================================================================
export function playMessageAlert() {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    // Pop court et doux : Mi5 fade-in rapide
    playTone(ctx, 660, ctx.currentTime, 0.15, 'sine', 0.25);
    playTone(ctx, 880, ctx.currentTime + 0.08, 0.10, 'sine', 0.15);
  } catch (e) {
    console.warn('[AudioAlert] Erreur message:', e);
  }
}


// =========================================================================
// 5. SONNERIE : SYNCHRO HORS-LIGNE RÉUSSIE (Accord parfait montant)
// =========================================================================
export function playSyncSuccessAlert() {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    // Accord parfait : Sol → Si → Ré → Sol (arpège rapide)
    playArpeggio(ctx, [392, 494, 587, 784], 0.15, 0.03, 'sine', 0.30);
  } catch (e) {
    console.warn('[AudioAlert] Erreur sync:', e);
  }
}


// =========================================================================
// DISPATCHER GÉNÉRIQUE
// =========================================================================
export function playAdminAlert(type: AlertType) {
  switch (type) {
    case 'new_order':      return playNewOrderAlert();
    case 'kyc_submission': return playKycSubmissionAlert();
    case 'incident':       return playIncidentAlert();
    case 'message':        return playMessageAlert();
    case 'sync_success':   return playSyncSuccessAlert();
  }
}
