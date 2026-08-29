import crypto from 'crypto';

/**
 * 🔒 RÈGLE DE SÉCURITÉ 2 : VALIDATION CRYPTOGRAPHIQUE DES WEBHOOKS (HMAC SHA-256)
 * Empeche les fausses notifications de paiement et la falsification des requêtes.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  secretKey: string
): boolean {
  if (!signature || !secretKey || !rawBody) {
    return false;
  }

  try {
    const computedSignature = crypto
      .createHmac('sha256', secretKey)
      .update(rawBody)
      .digest('hex');

    // Comparaison en temps constant pour éviter les attaques par chronométrage (timing attacks)
    const sigBuffer = Buffer.from(signature);
    const compBuffer = Buffer.from(computedSignature);

    if (sigBuffer.length !== compBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(sigBuffer, compBuffer);
  } catch (error) {
    console.error("Erreur de vérification de signature webhook :", error);
    return false;
  }
}
