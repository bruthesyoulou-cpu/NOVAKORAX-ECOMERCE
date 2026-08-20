import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSupabaseUserClient, getAuthenticatedUser } from '@/utils/supabaseServer';
import { extractAuthData, parseAuthData, coseToJwk } from '@/utils/webauthn';

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non autorisé. Veuillez vous connecter.' }, { status: 401 });
    }

    const body = await req.json();
    const { id, response } = body;
    if (!id || !response || !response.clientDataJSON || !response.attestationObject) {
      return NextResponse.json({ error: 'Données de vérification invalides.' }, { status: 400 });
    }

    // Récupérer le challenge depuis le cookie
    const cookieStore = await cookies();
    const storedChallenge = cookieStore.get('webauthn-registration-challenge')?.value;
    if (!storedChallenge) {
      return NextResponse.json({ error: 'Le challenge de sécurité a expiré ou est introuvable.' }, { status: 400 });
    }

    // Décodage de clientDataJSON
    const clientDataJSONStr = Buffer.from(response.clientDataJSON, 'base64').toString('utf-8');
    const clientData = JSON.parse(clientDataJSONStr);

    // Vérification du challenge
    const clientChallengeCleaned = clientData.challenge.replace(/=+$/, '');
    const storedChallengeCleaned = storedChallenge.replace(/=+$/, '');
    if (clientChallengeCleaned !== storedChallengeCleaned) {
      return NextResponse.json({ error: 'Le challenge de sécurité ne correspond pas.' }, { status: 400 });
    }

    // Vérification de l'origine
    const origin = new URL(req.url).origin;
    // Tolère l'absence de port dans localhost ou les variations mineures
    const originUrl = new URL(clientData.origin);
    const serverUrl = new URL(origin);
    if (originUrl.hostname !== serverUrl.hostname) {
      return NextResponse.json({ error: "L'origine de la requête est non autorisée." }, { status: 400 });
    }

    // Vérification du type
    if (clientData.type !== 'webauthn.create') {
      return NextResponse.json({ error: 'Type de cérémonie incorrect.' }, { status: 400 });
    }

    // Extraction et parsing de authData
    const authData = extractAuthData(response.attestationObject);
    const parsed = parseAuthData(authData);
    
    // Conversion de la clé publique COSE en JWK
    const jwk = coseToJwk(parsed.credentialPublicKey);

    // Enregistrement dans la base de données
    const supabase = await getSupabaseUserClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Erreur de connexion à la base de données.' }, { status: 500 });
    }

    // Insérer l'authentificateur dans la base
    const { error: insertError } = await supabase
      .from('user_authenticators')
      .insert({
        user_id: user.id,
        credential_id: id,
        credential_public_key: JSON.stringify(jwk),
        counter: parsed.signCount,
        transports: response.transports || ['internal']
      });

    if (insertError) {
      console.error("Erreur lors de l'enregistrement de l'authentificateur :", insertError);
      return NextResponse.json({ error: "L'authentificateur est déjà lié ou n'a pas pu être enregistré." }, { status: 400 });
    }

    // Activer WebAuthn dans le profil utilisateur
    const { error: updateProfileError } = await supabase
      .from('profiles')
      .update({ security_webauthn_enabled: true })
      .eq('id', user.id);

    if (updateProfileError) {
      console.error("Erreur de mise à jour du profil :", updateProfileError);
      return NextResponse.json({ error: 'Erreur lors de la configuration du profil.' }, { status: 500 });
    }

    // Nettoyer le cookie
    cookieStore.delete('webauthn-registration-challenge');

    return NextResponse.json({
      success: true,
      message: 'Authentificateur biométrique enregistré avec succès.'
    });

  } catch (err: any) {
    console.error("Erreur serveur WebAuthn Register Verify :", err);
    return NextResponse.json({ error: err.message || 'Erreur interne du serveur.' }, { status: 500 });
  }
}
