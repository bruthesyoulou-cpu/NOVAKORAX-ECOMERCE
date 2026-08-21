import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sanitize } from '@/utils/sanitizer';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import { setSessionCookies } from '@/app/actions/authActions';

const verifyPinSchema = z.object({
  email: z.string().email({ message: 'Adresse e-mail invalide.' }).trim(),
  pin: z.string()
    .min(4, { message: 'Le code PIN doit faire au moins 4 chiffres.' })
    .max(6, { message: 'Le code PIN doit faire au plus 6 chiffres.' })
    .regex(/^\d+$/, { message: 'Le code PIN doit contenir uniquement des chiffres.' })
    .trim(),
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Hachage sécurisé SHA-256 pour le code PIN
function hashPin(pin: string): string {
  return crypto.createHash('sha256').update(pin).digest('hex');
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sanitizedBody = sanitize(body);

    const parsed = verifyPinSchema.safeParse(sanitizedBody);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { email, pin } = parsed.data;

    // Rechercher le profil utilisateur
    const { data: profile, error: fetchError } = await supabase
      .from('profiles')
      .eq('email', email)
      .maybeSingle();

    if (!profile) {
      return NextResponse.json({ error: "Aucun profil trouvé avec cette adresse e-mail." }, { status: 404 });
    }

    const inputHash = hashPin(pin);

    if (!profile.pin_hash) {
      // Configuration automatique du PIN au premier essai pour simplifier le test/démo
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ pin_hash: inputHash })
        .eq('id', profile.id);

      if (updateError) {
        console.error("Erreur de sauvegarde du PIN :", updateError);
        return NextResponse.json({ error: "Impossible de configurer le code PIN pour ce profil." }, { status: 500 });
      }

      console.log(`[PIN CONFIG] Code PIN configuré et hashé avec succès pour ${email}`);
    } else {
      // Comparer avec le hash stocké en base de données
      if (profile.pin_hash !== inputHash) {
        return NextResponse.json({ error: "Code PIN de sécurité incorrect." }, { status: 400 });
      }
    }

    // Connexion réussie ! Définition des cookies
    await setSessionCookies('pin-fake-access-token', 'pin-fake-refresh-token', email);

    return NextResponse.json({
      success: true,
      message: "Connexion par code PIN autorisée.",
      user: {
        email: profile.email,
        nickname: profile.nickname || `${profile.first_name} ${profile.last_name}`.trim() || 'Livreur Novakorax',
        role: 'user'
      }
    });

  } catch (error) {
    console.error("Erreur verify-pin :", error);
    return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
  }
}
