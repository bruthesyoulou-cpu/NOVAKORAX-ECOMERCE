'use client';

/**
 * Synthétiseur Audio Zéro-Dépendance (Web Audio API)
 * Utilisé pour les notifications temps réel (Vendeur, Coursier, Admin).
 */

export function playSystemTone(type: 'success' | 'error' | 'cash_register' | 'notification' | 'dispatch' | string, volume: number = 0.5) {
  if (typeof window === 'undefined') return;

  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const gainNode = ctx.createGain();
    gainNode.gain.value = volume;
    gainNode.connect(ctx.destination);

    if (type === 'cash_register') {
      // Double bip étagé ascendant 523Hz ➔ 1046Hz avec résonance
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      
      osc1.type = 'sine';
      osc2.type = 'square';
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      
      const now = ctx.currentTime;
      
      // Premier bip (523Hz - C5)
      osc1.frequency.setValueAtTime(523.25, now);
      osc2.frequency.setValueAtTime(523.25, now);
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05);
      gainNode.gain.linearRampToValueAtTime(0, now + 0.15);
      
      // Deuxième bip (1046Hz - C6) plus brillant (Caisse enregistreuse)
      osc1.frequency.setValueAtTime(1046.50, now + 0.2);
      osc2.frequency.setValueAtTime(1046.50, now + 0.2);
      gainNode.gain.setValueAtTime(0, now + 0.2);
      gainNode.gain.linearRampToValueAtTime(0.4, now + 0.25);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.6);
      osc2.stop(now + 0.6);
    } 
    // Autres sons peuvent être implémentés ici
    
  } catch (err) {
    console.error("Audio API non supportée ou bloquée par le navigateur.");
  }
}
