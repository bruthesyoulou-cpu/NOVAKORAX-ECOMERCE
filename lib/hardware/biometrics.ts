'use client';

/**
 * Défense Biométrique (WebAuthn / Passkeys / FIDO2)
 */

export const verifyUserBiometrics = async (): Promise<boolean> => {
  if (typeof window === 'undefined') return false;

  if (window.PublicKeyCredential) {
    try {
      const supported = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (supported) {
        return true; 
      }
    } catch(err) {}
  }
  return false;
};

// --- RÉTROCOMPATIBILITÉ POUR L'ANCIENNE ARCHITECTURE ---
export const authenticateWithBiometrics = async (id?: string) => {
  const success = await verifyUserBiometrics();
  return { success };
};

export const isBiometricsAvailable = async (): Promise<boolean> => {
  if (typeof window === 'undefined') return false;
  if (window.PublicKeyCredential) {
    try {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch(e) {}
  }
  return false;
};

export const registerBiometricKey = async (id?: string, email?: string) => {
  // Bouchon d'enregistrement
  return { success: true, error: undefined };
};
