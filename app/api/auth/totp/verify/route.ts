import { NextResponse } from 'next/server';
import { getSupabaseUserClient, getAuthenticatedUser } from '@/utils/supabaseServer';
import { verifyTOTP } from '@/utils/totp';
import { z } from 'zod';
import { sanitize } from '@/utils/sanitizer';

const totpVerifySchema = z.object({
  code: z.string()
    .length(6, { message: 'Le code de vérification doit comporter 6 chiffres.' })
    .regex(/^\d+$/, { message: 'Le code doit contenir uniquement des chiffres.' })
    .trim(),
});

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non autorisé. Veuillez vous connecter.' }, { status: 401 });
    }

    const body = await req.json();
    const sanitizedBody = sanitize(body);
    
    // Validation Zod de l'entrée critique
    const { code } = totpVerifySchema.parse(sanitizedBody);


    const supabase = await getSupabaseUserClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Erreur de connexion à la base de données.' }, { status: 500 });
    }

    // Récupérer le secret TOTP stocké
    const { data: totpData, error: fetchError } = await supabase
      .from('user_totp_secrets')
      .select('secret')
      .eq('user_id', user.id)
      .single();

    if (fetchError || !totpData?.secret) {
      return NextResponse.json({ error: 'Aucune clé TOTP en attente de validation.' }, { status: 404 });
    }

    // Vérifier le code TOTP
    const isValid = verifyTOTP(totpData.secret, code);
    if (!isValid) {
      return NextResponse.json({ error: 'Code de double authentification invalide.' }, { status: 400 });
    }

    // Marquer le secret comme vérifié
    const { error: updateSecretError } = await supabase
      .from('user_totp_secrets')
      .update({ verified: true })
      .eq('user_id', user.id);

    if (updateSecretError) {
      console.error("Erreur de mise à jour du secret TOTP :", updateSecretError);
      return NextResponse.json({ error: 'Erreur lors de la validation du secret.' }, { status: 500 });
    }

    // Activer la 2FA dans la table profiles
    const { error: updateProfileError } = await supabase
      .from('profiles')
      .update({
        security_totp_enabled: true,
        security_totp_secret: totpData.secret
      })
      .eq('id', user.id);

    if (updateProfileError) {
      console.error("Erreur de mise à jour du profil utilisateur :", updateProfileError);
      return NextResponse.json({ error: 'Erreur lors de la configuration du profil.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Double authentification TOTP activée avec succès.'
    });

  } catch (err: any) {
    console.error("Erreur serveur TOTP Verify :", err);
    return NextResponse.json({ error: 'Erreur interne du serveur.' }, { status: 500 });
  }
}
