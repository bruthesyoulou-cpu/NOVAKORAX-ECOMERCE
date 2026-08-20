import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { getAuthenticatedUser } from '@/utils/supabaseServer';

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non autorisé. Veuillez vous connecter.' }, { status: 401 });
    }

    // Générer un challenge aléatoire de 32 octets encodé en base64url
    const challenge = crypto.randomBytes(32)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    // Stocker le challenge temporairement dans un cookie HttpOnly sécurisé (valide 5 min)
    const cookieStore = await cookies();
    cookieStore.set('webauthn-registration-challenge', challenge, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 300, // 5 minutes
      path: '/'
    });

    const rpId = new URL(req.url).hostname; // Ex: localhost ou domain.com
    const email = user.email || 'user';
    const nickname = user.user_metadata?.nickname || email.split('@')[0];

    const options = {
      challenge,
      rp: {
        name: 'Novakorax',
        id: rpId
      },
      user: {
        id: user.id,
        name: email,
        displayName: nickname
      },
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },  // ES256 (ECDSA P-256)
        { alg: -257, type: 'public-key' } // RS256 (RSA 2048)
      ],
      timeout: 60000,
      attestation: 'none',
      authenticatorSelection: {
        authenticatorAttachment: 'platform', // Touch ID, Face ID, Windows Hello
        residentKey: 'preferred',
        userVerification: 'preferred'
      }
    };

    return NextResponse.json(options);

  } catch (err: any) {
    console.error("Erreur WebAuthn Register Options :", err);
    return NextResponse.json({ error: 'Erreur interne du serveur.' }, { status: 500 });
  }
}
