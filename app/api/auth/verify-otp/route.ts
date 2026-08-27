import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sanitize } from '@/utils/sanitizer';
import { createClient } from '@supabase/supabase-js';
import { setSessionCookies } from '@/app/actions/authActions';

const verifyOtpSchema = z.object({
  phone: z.string().min(10, { message: 'Numéro de téléphone invalide.' }).trim(),
  code: z.string().length(6, { message: 'Le code OTP doit comporter 6 chiffres.' }).trim(),
});

// Récupération du store global d'OTP
const globalForOtp = global as unknown as {
  otpStore: Map<string, { otp: string; expiresAt: number }>
};
const otpStore = globalForOtp.otpStore || new Map();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sanitizedBody = sanitize(body);

    const parsed = verifyOtpSchema.safeParse(sanitizedBody);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { phone, code } = parsed.data;

    // Récupérer le code stocké
    const stored = otpStore.get(phone);

    if (!stored) {
      return NextResponse.json({ error: "Aucun code OTP n'a été demandé pour ce numéro." }, { status: 400 });
    }

    // Vérifier l'expiration (5 minutes)
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(phone);
      return NextResponse.json({ error: "Le code OTP a expiré (validité de 5 minutes)." }, { status: 400 });
    }

    // Vérifier la correspondance du code
    if (stored.otp !== code) {
      return NextResponse.json({ error: "Code de vérification OTP incorrect." }, { status: 400 });
    }

    // Code correct, suppression pour éviter le replay
    otpStore.delete(phone);

    // Rechercher l'utilisateur dans la table profiles
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    let email = 'sms.user@novakorax.com';
    let nickname = 'Utilisateur SMS';

    if (profile) {
      email = profile.email || email;
      nickname = profile.nickname || `${profile.first_name} ${profile.last_name}`.trim() || nickname;
    } else {
      console.log(`[SMS OTP] Aucun profil trouvé pour le numéro ${phone}. Utilisation du profil générique.`);
    }

    // Définir la session dans les cookies serveur
    await setSessionCookies('sms-fake-access-token', 'sms-fake-refresh-token', email);

    return NextResponse.json({
      success: true,
      message: "Connexion par OTP validée avec succès.",
      user: {
        email,
        phone,
        nickname
      }
    });
  } catch (error) {
    console.error("Erreur verify-otp :", error);
    return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
  }
}
