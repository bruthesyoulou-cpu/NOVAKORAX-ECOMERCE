'use server';

import { cookies } from 'next/headers';
import { loginSchema, signupSchema } from '@/lib/validations/authValidation';

/**
 * Définit les cookies de session sécurisés HttpOnly pour l'utilisateur
 */
export async function setSessionCookies(accessToken: string, refreshToken: string, email: string) {
  try {
    const cookieStore = await cookies();

    // Cookie d'accès de session Supabase (HttpOnly, Secure, SameSite)
    cookieStore.set('sb-access-token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60, // 1 heure (ou durée du token de Supabase)
      path: '/',
    });

    // Cookie de rafraîchissement Supabase (HttpOnly, Secure, SameSite)
    cookieStore.set('sb-refresh-token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 30, // 30 jours
      path: '/',
    });

    // Optionnel : cookie de session simple novakorax pour correspondre aux attentes du projet
    cookieStore.set('novakorax_user_session', JSON.stringify({ email, role: 'user' }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    });

    return { success: true };
  } catch (err) {
    console.error("Erreur lors de la définition des cookies de session :", err);
    return { success: false, error: "Erreur serveur de session." };
  }
}

/**
 * Supprime les cookies de session (déconnexion)
 */
export async function clearSessionCookies() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete('sb-access-token');
    cookieStore.delete('sb-refresh-token');
    cookieStore.delete('novakorax_user_session');
    return { success: true };
  } catch (err) {
    console.error("Erreur lors de la suppression des cookies de session :", err);
    return { success: false };
  }
}
