'use client';

/**
 * Utilitaire de Device Fingerprinting Anti-Fraude
 * Génère une empreinte numérique unique (Device ID) par appareil
 * en combinant FingerprintJS et un fallback de Canvas/System hashing.
 */

// Fonction de hachage simple SHA-256 ou MurmurHash simule pour formater en chaîne alphanumérique
function cyrb53(str: string, seed = 0): string {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
}

// Empreinte Canvas HTML5
function getCanvasFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    
    // Dessiner un texte avec différentes polices, ombres et dégradés
    canvas.width = 200;
    canvas.height = 50;
    ctx.textBaseline = "top";
    ctx.font = "14px 'Arial', sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#f60";
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("Novakorax, AntiFraud 2026!", 2, 15);
    ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
    ctx.font = "16px 'Georgia', serif";
    ctx.fillText("Livreur Pro 🤝 FHT", 4, 30);
    
    return canvas.toDataURL();
  } catch (e) {
    return '';
  }
}

export async function getDeviceFingerprint(): Promise<string> {
  if (typeof window === 'undefined') {
    return 'server-side';
  }

  // 1. Essayer de récupérer le fingerprint depuis le stockage local (persistance)
  const cachedId = localStorage.getItem('novakorax_device_fingerprint');
  if (cachedId) {
    return cachedId;
  }

  let rawComponents = '';

  try {
    // 2. Fallback de collecte d'informations système (Canvas, Screen, Audio, Plugins)
    const canvasHash = getCanvasFingerprint();
    const screenInfo = `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`;
    const userAgent = navigator.userAgent;
    const language = navigator.language || '';
    const timezone = new Date().getTimezoneOffset().toString();
    const hardwareConcurrency = navigator.hardwareConcurrency?.toString() || 'unknown';
    
    rawComponents = `${userAgent}|${screenInfo}|${language}|${timezone}|${hardwareConcurrency}|${canvasHash}`;
  } catch (err) {
    console.error("Erreur de collecte d'empreinte matérielle :", err);
    rawComponents = Math.random().toString(36).substring(2);
  }

  // Hacher les caractéristiques pour générer le Device ID final (format UUID / Hex)
  const finalHash = `dev_${cyrb53(rawComponents)}`;
  
  // Sauvegarder dans le localStorage pour accélérer les futures connexions
  localStorage.setItem('novakorax_device_fingerprint', finalHash);

  return finalHash;
}
