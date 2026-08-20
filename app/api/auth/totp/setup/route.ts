import { NextResponse } from 'next/server';
import { getSupabaseUserClient, getAuthenticatedUser } from '@/utils/supabaseServer';
import { generateSecret } from '@/utils/totp';

export async function POST() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non autorisé. Veuillez vous connecter.' }, { status: 401 });
    }

    const supabase = await getSupabaseUserClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Erreur de connexion à la base de données.' }, { status: 500 });
    }

    // Générer un secret TOTP (20 octets = 32 caractères Base32)
    const secret = generateSecret(32);

    // Stocker ou mettre à jour le secret dans la table user_totp_secrets
    const { error } = await supabase
      .from('user_totp_secrets')
      .upsert(
        { user_id: user.id, secret: secret, verified: false },
        { onConflict: 'user_id' }
      );

    if (error) {
      console.error("Erreur d'enregistrement du secret TOTP :", error);
      return NextResponse.json({ error: "Impossible de générer le secret TOTP." }, { status: 500 });
    }

    const email = user.email || 'user';
    const issuer = 'Novakorax';
    const otpauthUrl = `otpauth://totp/${issuer}:${email}?secret=${secret}&issuer=${issuer}`;
    
    // Générer l'URL du QR code avec l'API publique sécurisée de qrserver
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(otpauthUrl)}`;

    return NextResponse.json({
      success: true,
      secret,
      otpauthUrl,
      qrCodeUrl
    });

  } catch (err: any) {
    console.error("Erreur serveur TOTP Setup :", err);
    return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
  }
}
