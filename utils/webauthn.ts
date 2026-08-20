import crypto from 'crypto';

/**
 * Extrait authData de l'attestationObject CBOR (encodé en Base64).
 * Utilise une recherche par motif binaire pour localiser authData de manière robuste.
 */
export function extractAuthData(attestationObjectB64: string): Buffer {
  const buffer = Buffer.from(attestationObjectB64, 'base64');
  
  // Cherche le motif "authData" encodé en CBOR Text String : 0x68 followed by "authData"
  const marker = Buffer.from([0x68, 0x61, 0x75, 0x74, 0x68, 0x44, 0x61, 0x74, 0x61]);
  const index = buffer.indexOf(marker);
  if (index === -1) {
    throw new Error("authData introuvable dans l'attestationObject.");
  }
  
  let offset = index + marker.length;
  const typeByte = buffer[offset];
  let length = 0;
  
  if (typeByte >= 0x40 && typeByte <= 0x57) {
    length = typeByte - 0x40;
    offset += 1;
  } else if (typeByte === 0x58) {
    length = buffer[offset + 1];
    offset += 2;
  } else if (typeByte === 0x59) {
    length = buffer.readUInt16BE(offset + 1);
    offset += 3;
  } else if (typeByte === 0x5a) {
    length = buffer.readUInt32BE(offset + 1);
    offset += 5;
  } else {
    throw new Error("Type de Byte String CBOR non supporté pour authData.");
  }
  
  return buffer.subarray(offset, offset + length);
}

/**
 * Analyse le buffer authData pour extraire le credentialId et la clé publique CBOR brute.
 */
export function parseAuthData(authData: Buffer) {
  const rpIdHash = authData.subarray(0, 32);
  const flags = authData[32];
  const signCount = authData.readUInt32BE(33);
  
  const hasAt = (flags & 0x40) !== 0; // bit 6 : Attested Credential Data Present
  if (!hasAt) {
    throw new Error("L'attestation d'authentificateur ne contient pas de données d'authentification (AT flag non défini).");
  }
  
  const aaguid = authData.subarray(38, 54);
  const credentialIdLength = authData.readUInt16BE(54);
  const credentialId = authData.subarray(56, 56 + credentialIdLength);
  const credentialPublicKey = authData.subarray(56 + credentialIdLength);
  
  return {
    rpIdHash,
    flags,
    signCount,
    aaguid,
    credentialId,
    credentialPublicKey
  };
}

/**
 * Convertit une clé publique COSE en format JWK (JSON Web Key).
 * Supporte ES256 (ECDSA P-256) et RS256 (RSA).
 */
export function coseToJwk(coseKey: Buffer): any {
  // Recherche par motif binaire simple pour ES256 (kty=EC2, alg=ES256, crv=P-256)
  // X : label -2 (0x21), Y : label -3 (0x22)
  const xMarker = Buffer.from([0x21, 0x58, 0x20]); // Clé -2, type Byte String de 32 octets
  const yMarker = Buffer.from([0x22, 0x58, 0x20]); // Clé -3, type Byte String de 32 octets
  
  const xIndex = coseKey.indexOf(xMarker);
  const yIndex = coseKey.indexOf(yMarker);
  
  if (xIndex !== -1 && yIndex !== -1) {
    // ES256 détecté
    const xBuffer = coseKey.subarray(xIndex + xMarker.length, xIndex + xMarker.length + 32);
    const yBuffer = coseKey.subarray(yIndex + yMarker.length, yIndex + yMarker.length + 32);
    
    return {
      kty: 'EC',
      crv: 'P-256',
      x: xBuffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
      y: yBuffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
      ext: true
    };
  }
  
  // Recherche par motif pour RS256 (kty=RSA, alg=RS256)
  // n (modulo) : label -1 (0x20), e (exposant) : label -2 (0x21)
  const nMarker = Buffer.from([0x20, 0x59, 0x01, 0x00]); // Clé -1, type Byte String de 256 octets
  const eMarker = Buffer.from([0x21, 0x43]); // Clé -2, type Byte String de 3 octets
  
  const nIndex = coseKey.indexOf(nMarker);
  const eIndex = coseKey.indexOf(eMarker);
  
  if (nIndex !== -1 && eIndex !== -1) {
    // RS256 détecté
    const nBuffer = coseKey.subarray(nIndex + nMarker.length, nIndex + nMarker.length + 256);
    const eBuffer = coseKey.subarray(eIndex + eMarker.length, eIndex + eMarker.length + 3);
    
    return {
      kty: 'RSA',
      n: nBuffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
      e: eBuffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
      ext: true
    };
  }
  
  throw new Error("Algorithme de clé publique WebAuthn non pris en charge (seuls ES256 et RS256 sont supportés).");
}

/**
 * Convertit une signature ECDSA au format DER ASN.1 en format brut IEEE P1363 (64 octets).
 * Nécessaire car l'API Web Crypto s'attend à du format brut.
 */
export function derToJose(signature: Buffer): Buffer {
  let offset = 0;
  if (signature[offset++] !== 0x30) {
    throw new Error("Format de signature DER invalide (Séquence attendue).");
  }
  
  let seqLen = signature[offset++];
  if (seqLen === 0x81) {
    seqLen = signature[offset++];
  }
  
  if (signature[offset++] !== 0x02) {
    throw new Error("Format de signature DER invalide (Entier R attendu).");
  }
  let rLen = signature[offset++];
  let rStart = offset;
  offset += rLen;
  
  if (signature[offset++] !== 0x02) {
    throw new Error("Format de signature DER invalide (Entier S attendu).");
  }
  let sLen = signature[offset++];
  let sStart = offset;
  
  let rBody = signature.subarray(rStart, rStart + rLen);
  if (rBody[0] === 0x00 && rBody.length > 32) {
    rBody = rBody.subarray(1);
  }
  
  let sBody = signature.subarray(sStart, sStart + sLen);
  if (sBody[0] === 0x00 && sBody.length > 32) {
    sBody = sBody.subarray(1);
  }
  
  const jose = Buffer.alloc(64);
  rBody.copy(jose, 32 - rBody.length);
  sBody.copy(jose, 64 - sBody.length);
  
  return jose;
}

/**
 * Décode une chaîne base64url en Buffer.
 */
export function base64urlToBuffer(b64url: string): Buffer {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (b64.length % 4)) % 4;
  return Buffer.from(b64 + '='.repeat(padLen), 'base64');
}
