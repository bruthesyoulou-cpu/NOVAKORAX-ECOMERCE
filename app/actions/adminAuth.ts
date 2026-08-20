'use server';

import crypto from 'crypto';
import { cookies } from 'next/headers';
import { z } from 'zod';

const adminPasswordSchema = z.string().min(1, { message: "Le mot de passe est obligatoire." });

/**
 * Vérifie de manière sécurisée (côté serveur) le mot de passe administrateur.
 * Si le mot de passe correspond, définit un cookie HTTP-Only sécurisé.
 * @param passwordInput Le mot de passe saisi par l'utilisateur
 */
export async function verifyAdminPassword(passwordInput: string): Promise<{ success: boolean }> {
  try {
    // Validation Zod de l'entrée critique
    const validatedPassword = adminPasswordSchema.parse(passwordInput);

    // Récupérer la liste des mots de passe depuis les variables d'environnement
    const passwordsStr = process.env.ADMIN_PASSWORDS || 'novakorax2026,novakorax_secure_admin_2026';
    const allowedPasswords = passwordsStr.split(',').map(p => p.trim());

    // Nettoyer l'entrée utilisateur pour enlever les espaces ou retours à la ligne (ex: copier-coller)
    const cleanInput = passwordInput.trim();

    let isMatch = false;
    const inputBuffer = Buffer.from(cleanInput);

    // Vérifier de manière sécurisée contre chaque mot de passe autorisé
    for (const password of allowedPasswords) {
      const correctBuffer = Buffer.from(password);
      
      if (inputBuffer.length === correctBuffer.length) {
        if (crypto.timingSafeEqual(inputBuffer, correctBuffer)) {
          isMatch = true;
        }
      } else {
        // Comparaison factice pour lisser le temps de calcul et éviter les fuites temporelles
        crypto.timingSafeEqual(correctBuffer, correctBuffer);
      }
    }

    // Si le mot de passe correspond, on crée le cookie de session sécurisé
    if (isMatch) {
      const cookieStore = await cookies();
      cookieStore.set('novakorax_admin_token', 'true', {
        httpOnly: true, // Protection totale contre le vol de session via script XSS
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 4, // Session active pour 4 heures
        path: '/',
      });
    }

    return { success: isMatch };
  } catch (err) {
    console.error("Erreur d'authentification administrateur serveur :", err);
    return { success: false };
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
