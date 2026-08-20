import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { getSupabaseUserClient, getAuthenticatedUser } from '@/utils/supabaseServer';

export async function POST(req: Request) {
  try {
    // Tenter de récupérer l'utilisateur s'il est déjà connecté (pour authentification double/confirmation)
    const user = await getAuthenticatedUser();
    const supabase = await getSupabaseUserClient();

    // Générer un challenge de 32 octets encodé en base64url
    const challenge = crypto.randomBytes(32)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    // Stocker le challenge dans un cookie HttpOnly sécurisé (valide 5 min)
    const cookieStore = await cookies();
    cookieStore.set('webauthn-login-challenge', challenge, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 300,
      path: '/'
    });

    const rpId = new URL(req.url).hostname;
    
    // Récupérer les identifiants d'authentificateurs autorisés si l'utilisateur est connecté
    let allowCredentials: any[] = [];
    if (user && supabase) {
      const { data: authenticators } = await supabase
        .from('user_authenticators')
        .select('credential_id')
        .eq('user_id', user.id);

      if (authenticators) {
        allowCredentials = authenticators.map(auth => ({
          id: auth.credential_id,
          type: 'public-key',
          transports: ['internal']
        }));
      }
    }

    const options: any = {
      challenge,
      rpId,
      userVerification: 'preferred',
      timeout: 60000
    };

    if (allowCredentials.length > 0) {
      options.allowCredentials = allowCredentials;
    }

    return NextResponse.json(options);

  } catch (err: any) {
    console.error("Erreur WebAuthn Login Options :", err);
    return NextResponse.json({ error: 'Erreur interne du serveur.' }, { status: 500 });
  }
}
