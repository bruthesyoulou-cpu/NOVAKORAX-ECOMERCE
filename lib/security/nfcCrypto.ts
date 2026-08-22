import crypto from 'crypto';

/**
 * 🔐 AGENT SÉCURITÉ & POLICE — MOTEUR CRYPTOGRAPHIQUE NFC SHA-256
 * Signature inaltérable et vérification de passeport numérique physique avec sel secret serveur.
 */

const NFC_SECRET_SALT = process.env.NOVAKORAX_NFC_PEPPER || 'novakorax_fht_immutable_salt_2026_xof_secure';

export interface NfcCertificateSignature {
  serialNumber: string;
  nfcTagUid: string;
  mintTimestamp: number;
  blockHash: string;
  verificationToken: string;
}

export interface NfcVerificationResult {
  isValid: boolean;
  isAuthentic: boolean;
  tampered: boolean;
  computedHash: string;
  reason?: string;
}

/**
 * 🔒 1. Génération de l'empreinte cryptographique immuable SHA-256
 * Combine : Numéro de série, UID de la puce NTAG213, horodatage de gravure et sel secret serveur.
 */
export function generateNfcCertificateHash(
  serialNumber: string, 
  nfcTagUid: string, 
  mintTimestamp: number = Date.now()
): NfcCertificateSignature {
  const payload = `${serialNumber.trim()}::${nfcTagUid.trim()}::${mintTimestamp}::${NFC_SECRET_SALT}`;
  
  // Hash SHA-256 de bloc
  const blockHash = '0x' + crypto.createHash('sha256').update(payload).digest('hex');

  // Token HMAC de vérification publique signé
  const verificationToken = crypto
    .createHmac('sha256', NFC_SECRET_SALT)
    .update(`${serialNumber}::${blockHash}`)
    .digest('hex');

  return {
    serialNumber,
    nfcTagUid,
    mintTimestamp,
    blockHash,
    verificationToken,
  };
}

/**
 * 🔍 2. Vérification d'authenticité isolée côté serveur
 * Reconstitue et certifie le hash sans jamais exposer le sel cryptographique au client.
 */
export function verifyNfcCertificate(
  serialNumber: string,
  nfcTagUid: string,
  mintTimestamp: number,
  providedBlockHash: string
): NfcVerificationResult {
  if (!serialNumber || !nfcTagUid || !providedBlockHash) {
    return {
      isValid: false,
      isAuthentic: false,
      tampered: true,
      computedHash: '',
      reason: 'Paramètres cryptographiques incomplets pour la certification.',
    };
  }

  const payload = `${serialNumber.trim()}::${nfcTagUid.trim()}::${mintTimestamp}::${NFC_SECRET_SALT}`;
  const expectedHash = '0x' + crypto.createHash('sha256').update(payload).digest('hex');

  // Comparaison en temps constant pour contrer les attaques par canal auxiliaire (Timing Attacks)
  const isMatch = crypto.timingSafeEqual(
    Buffer.from(expectedHash.toLowerCase()),
    Buffer.from(providedBlockHash.toLowerCase())
  );

  if (!isMatch) {
    return {
      isValid: false,
      isAuthentic: false,
      tampered: true,
      computedHash: expectedHash,
      reason: 'Échec de concordance cryptographique SHA-256 : Contrefaçon ou altération détectée.',
    };
  }

  return {
    isValid: true,
    isAuthentic: true,
    tampered: false,
    computedHash: expectedHash,
  };
}

/**
 * 🛡️ 3. Signature d'un transfert de propriété immuable
 */
export function signOwnershipTransfer(
  certificateId: string,
  fromUserId: string,
  toUserId: string,
  salePrice: number,
  fhtRoyalty: number,
  timestamp: number = Date.now()
): string {
  const transferPayload = `${certificateId}::${fromUserId}::${toUserId}::${salePrice}::${fhtRoyalty}::${timestamp}::${NFC_SECRET_SALT}`;
  return '0x' + crypto.createHash('sha256').update(transferPayload).digest('hex');
}
