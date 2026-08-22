/**
 * 🔐 AGENT BIOMÉTRIE & WEBAUTHN — NOVAKORAX
 * Gestion de l'authentification biométrique locale (Touch ID, Face ID, Windows Hello)
 * avec bascule de secours sur code PIN ou mot de passe en cas de refus ou indisponibilité.
 */

import { playAppSound, triggerHaptic } from './deviceBridge';

export interface BiometricAuthResult {
  success: boolean;
  credentialId?: string;
  error?: string;
  fallbackToPinRequired?: boolean;
}

/**
 * 🔍 1. Vérification de la disponibilité du capteur biométrique
 */
export async function isBiometricsAvailable(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!window.PublicKeyCredential) return false;

  try {
    const isAvailable = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return !!isAvailable;
  } catch (_) {
    return false;
  }
}

/**
 * 🛡️ 2. Enregistrement d'une clé biométrique (Passkey / WebAuthn)
 */
export async function registerBiometricKey(
  userId: string, 
  userEmail: string
): Promise<BiometricAuthResult> {
  const available = await isBiometricsAvailable();
  if (!available) {
    return {
      success: false,
      error: "Capteur biométrique non disponible sur cet appareil.",
      fallbackToPinRequired: true
    };
  }

  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    const publicKeyCredentialCreationOptions: PublicKeyCredentialCreationOptions = {
      challenge,
      rp: {
        name: "Novakorax Security Core",
        id: window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname,
      },
      user: {
        id: Uint8Array.from(userId || 'user-1', c => c.charCodeAt(0)),
        name: userEmail,
        displayName: userEmail.split('@')[0] || "Membre Novakorax",
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" }, // ES256
        { alg: -257, type: "public-key" }, // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
        residentKey: "preferred",
      },
      timeout: 60000,
      attestation: "none",
    };

    const credential = await navigator.credentials.create({
      publicKey: publicKeyCredentialCreationOptions,
    }) as any;

    if (credential) {
      triggerHaptic('success');
      playAppSound('biometric_success', 0.25);
      
      // Stockage local de l'identifiant pour vérification rapide
      localStorage.setItem(`novakorax_passkey_${userId}`, credential.id);

      return {
        success: true,
        credentialId: credential.id,
      };
    }

    return { success: false, error: "Création de la clé biométrique annulée.", fallbackToPinRequired: true };
  } catch (err: any) {
    triggerHaptic('warning');
    return {
      success: false,
      error: err.message || "Erreur lors de l'enregistrement biométrique.",
      fallbackToPinRequired: true,
    };
  }
}

/**
 * ⚡ 3. Authentification rapide par Biométrie (Validation de transaction / Connexion)
 */
export async function authenticateWithBiometrics(
  userId: string
): Promise<BiometricAuthResult> {
  const available = await isBiometricsAvailable();
  if (!available) {
    return {
      success: false,
      error: "Authentification biométrique non supportée.",
      fallbackToPinRequired: true,
    };
  }

  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    const savedCredentialId = localStorage.getItem(`novakorax_passkey_${userId}`);

    const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
      challenge,
      timeout: 60000,
      rpId: window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname,
      userVerification: "required",
      ...(savedCredentialId ? {
        allowCredentials: [{
          id: Uint8Array.from(atob(savedCredentialId) || savedCredentialId, c => c.charCodeAt(0)),
          type: "public-key",
        }]
      } : {}),
    };

    const assertion = await navigator.credentials.get({
      publicKey: publicKeyCredentialRequestOptions,
    }) as any;

    if (assertion) {
      triggerHaptic('success');
      playAppSound('biometric_success', 0.3);
      return {
        success: true,
        credentialId: assertion.id,
      };
    }

    return {
      success: false,
      error: "Authentification biométrique non complétée.",
      fallbackToPinRequired: true,
    };
  } catch (err: any) {
    triggerHaptic('warning');
    return {
      success: false,
      error: err.name === 'NotAllowedError' 
        ? "Authentification biométrique refusée par l'utilisateur." 
        : err.message || "Erreur biométrique.",
      fallbackToPinRequired: true,
    };
  }
}
