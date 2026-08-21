'use server';

import crypto from 'crypto';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { getAuthenticatedUser, getSupabaseUserClient } from '@/utils/supabaseServer';
import { verifyTOTP } from '@/utils/totp';

const adminPasswordSchema = z.string().min(1, { message: "Le mot de passe est obligatoire." });

/**
 * Hache de manière sécurisée un mot de passe en utilisant PBKDF2 avec sel aléatoire.
 */
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Vérifie un mot de passe par rapport à son hash salé en utilisant une comparaison à temps constant.
 */
function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const verifyHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(verifyHash, 'hex'));
}

/**
 * Vérifie de manière sécurisée (côté serveur) le mot de passe administrateur.
 * Si le mot de passe correspond, définit un cookie HTTP-Only sécurisé.
 */
export async function verifyAdminPassword(passwordInput: string): Promise<{ success: boolean }> {
  try {
    const validatedPassword = adminPasswordSchema.parse(passwordInput);
    const cleanInput = validatedPassword.trim();

    // Connexion à Supabase avec les clés publiques de base
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    const systemClient = createClient(supabaseUrl, supabaseAnonKey);

    // Récupérer le hash depuis la table platform_system_state
    const { data: systemState } = await systemClient
      .from('platform_system_state')
      .select('admin_password_hash')
      .eq('id', 1)
      .single();

    const storedHash = systemState?.admin_password_hash;
    let isMatch = false;

    if (storedHash) {
      isMatch = verifyPassword(cleanInput, storedHash);
    } else {
      // Fallback sur la variable d'environnement pour la compatibilité initiale
      const passwordsStr = process.env.ADMIN_PASSWORDS || 'novakorax2026,novakorax_secure_admin_2026';
      const allowedPasswords = passwordsStr.split(',').map(p => p.trim());

      const inputBuffer = Buffer.from(cleanInput);
      for (const password of allowedPasswords) {
        const correctBuffer = Buffer.from(password);
        
        if (inputBuffer.length === correctBuffer.length) {
          if (crypto.timingSafeEqual(inputBuffer, correctBuffer)) {
            isMatch = true;
          }
        } else {
          // Comparaison factice
          crypto.timingSafeEqual(correctBuffer, correctBuffer);
        }
      }
    }

    if (isMatch) {
      const cookieStore = await cookies();
      cookieStore.set('novakorax_admin_token', 'true', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 4,
        path: '/',
      });
    }

    return { success: isMatch };
  } catch (err) {
    console.error("Erreur verifyAdminPassword :", err);
    return { success: false };
  }
}

/**
 * Modifie le mot de passe maître administrateur après validation 2FA TOTP.
 */
export async function changeAdminPassword(
  oldPasswordInput: string,
  newPasswordInput: string,
  totpCode: string
): Promise<{ success: boolean; message: string }> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return { success: false, message: "Non authentifié. Veuillez vous connecter." };
    }

    const supabase = await getSupabaseUserClient();
    if (!supabase) {
      return { success: false, message: "Erreur de session Supabase." };
    }

    // Récupérer le profil et le secret TOTP
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin, security_totp_secret, security_totp_enabled')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.is_admin) {
      return { success: false, message: "Accès refusé. Rôle administrateur requis." };
    }

    // Le TOTP est obligatoire pour modifier le mot de passe de l'admin
    const totpSecret = profile.security_totp_secret || process.env.ADMIN_TOTP_SECRET || 'NOVAKORAXADMINSECRET2026';
    const isTotpValid = verifyTOTP(totpSecret, totpCode);
    if (!isTotpValid) {
      return { success: false, message: "Code 2FA TOTP incorrect." };
    }

    // Vérifier l'ancien mot de passe
    const { data: systemState } = await supabase
      .from('platform_system_state')
      .select('admin_password_hash')
      .eq('id', 1)
      .single();

    const storedHash = systemState?.admin_password_hash;
    let isOldPasswordCorrect = false;

    if (storedHash) {
      isOldPasswordCorrect = verifyPassword(oldPasswordInput, storedHash);
    } else {
      const passwordsStr = process.env.ADMIN_PASSWORDS || 'novakorax2026,novakorax_secure_admin_2026';
      const allowedPasswords = passwordsStr.split(',').map(p => p.trim());
      isOldPasswordCorrect = allowedPasswords.includes(oldPasswordInput);
    }

    if (!isOldPasswordCorrect) {
      return { success: false, message: "Mot de passe actuel incorrect." };
    }

    // Mettre à jour avec le nouveau hash salé
    const newHash = hashPassword(newPasswordInput);
    const { error: updateError } = await supabase
      .from('platform_system_state')
      .update({ admin_password_hash: newHash })
      .eq('id', 1);

    if (updateError) {
      console.error("Erreur DB platform_system_state :", updateError);
      return { success: false, message: "Erreur lors de l'enregistrement du mot de passe." };
    }

    // Log d'audit
    await supabase.from('audit_logs').insert({
      user_id: user.id,
      action: "Modification sécurisée du mot de passe maître (2FA Validé)",
      category: "Sécurité",
      status: "Succès",
      details: { timestamp: new Date().toISOString() }
    });

    return { success: true, message: "Le mot de passe maître a été modifié avec succès." };
  } catch (err: any) {
    console.error("Erreur changeAdminPassword :", err);
    return { success: false, message: "Erreur interne du serveur." };
  }
}

/**
 * Supprime le cookie sécurisé de session administrateur (Déconnexion).
 */
export async function logoutAdmin() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete('novakorax_admin_token');
    return { success: true };
  } catch (err) {
    console.error("Erreur lors de la déconnexion administrateur :", err);
    return { success: false };
  }
}
