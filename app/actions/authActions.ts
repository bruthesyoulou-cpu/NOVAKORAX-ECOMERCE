'use server';

import { cookies, headers } from 'next/headers';
import { loginSchema, signupSchema } from '@/lib/validations/authValidation';
import { supabase } from '@/utils/supabaseClient';

function decodeJWT(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(base64);
    return JSON.parse(decoded);
  } catch (e) {
    return null;
  }
}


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

    // Invalidate prior sessions and insert new active user session
    const decoded = decodeJWT(accessToken);
    const userId = decoded?.sub;
    const cryptoObj = require('crypto');
    const tokenHash = cryptoObj.createHash('sha256').update(accessToken).digest('hex');

    if (userId) {
      await supabase
        .from('active_user_sessions')
        .update({ is_revoked: true })
        .eq('user_id', userId)
        .eq('is_revoked', false);
    }

    let ipAddress = '127.0.0.1';
    let userAgent = 'NextJS Server Action';
    try {
      const headersList = await headers();
      ipAddress = headersList.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';
      userAgent = headersList.get('user-agent') || 'NextJS Server Action';
    } catch (e) {
      // Ignore if headers are not available
    }

    await supabase
      .from('active_user_sessions')
      .insert({
        user_id: userId,
        session_token_hash: tokenHash,
        ip_address: ipAddress,
        user_agent: userAgent,
        expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString() // 1 hour max age matching cookie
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
    const accessToken = cookieStore.get('sb-access-token')?.value;
    if (accessToken) {
      const cryptoObj = require('crypto');
      const tokenHash = cryptoObj.createHash('sha256').update(accessToken).digest('hex');
      await supabase
        .from('active_user_sessions')
        .update({ is_revoked: true })
        .eq('session_token_hash', tokenHash);
    }
    cookieStore.delete('sb-access-token');
    cookieStore.delete('sb-refresh-token');
    cookieStore.delete('novakorax_user_session');
    return { success: true };
  } catch (err) {
    console.error("Erreur lors de la suppression des cookies de session :", err);
    return { success: false };
  }
}
