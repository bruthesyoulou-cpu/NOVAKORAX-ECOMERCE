import crypto from 'crypto';

/**
 * Convertit une chaîne de caractères encodée en Base32 en un Buffer d'octets.
 */
function base32ToBuffer(base32: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const cleaned = base32.toUpperCase().replace(/=+$/, '').replace(/-/g, '');
  let bits = '';
  for (let i = 0; i < cleaned.length; i++) {
    const val = alphabet.indexOf(cleaned[i]);
    if (val === -1) {
      throw new Error(`Caractère Base32 invalide : ${cleaned[i]}`);
    }
    bits += val.toString(2).padStart(5, '0');
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.substring(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

/**
 * Génère le code TOTP à un instant T (décalé de timeStep * 30 secondes).
 */
export function generateTOTP(secret: string, timeStep: number = 0): string {
  const key = base32ToBuffer(secret);
  const epoch = Math.floor(Date.now() / 1000);
  const counterValue = Math.floor(epoch / 30) + timeStep;
  
  // Le compteur doit être encodé en Big-Endian sur 8 octets
  const counterBuffer = Buffer.alloc(8);
  counterBuffer.writeBigInt64BE(BigInt(counterValue));
  
  // Calcul du HMAC-SHA1
  const hmac = crypto.createHmac('sha1', key);
  hmac.update(counterBuffer);
  const hmacResult = hmac.digest();
  
  // Troncature dynamique (RFC 4226)
  const offset = hmacResult[hmacResult.length - 1] & 0xf;
  const binary = ((hmacResult[offset] & 0x7f) << 24) |
                 ((hmacResult[offset + 1] & 0xff) << 16) |
                 ((hmacResult[offset + 2] & 0xff) << 8) |
                 (hmacResult[offset + 3] & 0xff);
  
  const otp = binary % 1000000;
  return otp.toString().padStart(6, '0');
}

/**
 * Valide un jeton TOTP saisi par l'utilisateur avec une fenêtre de tolérance (par défaut 1 step = ±30s).
 */
export function verifyTOTP(secret: string, token: string, window: number = 1): boolean {
  const cleanToken = token.trim();
  if (cleanToken.length !== 6 || isNaN(Number(cleanToken))) {
    return false;
  }
  
  for (let i = -window; i <= window; i++) {
    if (generateTOTP(secret, i) === cleanToken) {
      return true;
    }
  }
  return false;
}

/**
 * Génère un secret cryptographique aléatoire encodé en Base32.
 */
export function generateSecret(length: number = 32): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bytes = crypto.randomBytes(length);
  let secret = '';
  for (let i = 0; i < length; i++) {
    secret += alphabet[bytes[i] % alphabet.length];
  }
  return secret;
}
