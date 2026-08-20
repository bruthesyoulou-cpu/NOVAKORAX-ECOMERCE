/**
 * Générateur de code de session sécurisé pour le panier collaboratif.
 * Format : NKX-XXXXX (où XXXXX est une chaîne aléatoire de 5 caractères alphanumériques en majuscules)
 */
export function generateSessionCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let randomPart = '';
  for (let i = 0; i < 5; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    randomPart += chars.charAt(randomIndex);
  }
  return `NKX-${randomPart}`;
}
