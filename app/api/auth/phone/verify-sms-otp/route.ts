import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sanitize } from '@/utils/sanitizer';
import { createClient } from '@supabase/supabase-js';
import { setSessionCookies } from '@/app/actions/authActions';

const verifySmsOtpSchema = z.object({
  phone: z.string().min(10, { message: 'Le numéro de téléphone doit comporter au moins 10 caractères.' }).trim(),
  code: z.string().length(6, { message: 'Le code OTP doit comporter 6 chiffres.' }).trim(),
});

const globalForOtp = global as unknown as {
  otpStore: Map<string, { otp: string; expiresAt: number }>
};
if (!globalForOtp.otpStore) {
  globalForOtp.otpStore = new Map();
}
const otpStore = globalForOtp.otpStore;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sanitizedBody = sanitize(body);

    const parsed = verifySmsOtpSchema.safeParse(sanitizedBody);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { phone, code } = parsed.data;

    // Récupérer le code stocké
    const stored = otpStore.get(phone);

    if (!stored) {
      return NextResponse.json({ error: "Aucun code OTP demandé pour ce numéro." }, { status: 400 });
    }

    // Vérifier l'expiration (5 minutes)
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(phone);
      return NextResponse.json({ error: "Le code OTP a expiré." }, { status: 400 });
    }

    // Vérifier le code
    if (stored.otp !== code) {
      return NextResponse.json({ error: "Code OTP incorrect." }, { status: 400 });
    }

    // Code correct, suppression anti-replay
    otpStore.delete(phone);

    // Récupérer le profil du vendeur/client lié à ce numéro
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    let email = 'sms.user@novakorax.com';
    let nickname = 'Utilisateur SMS';
    let role = 'user';

    if (profile) {
      email = profile.email || email;
      nickname = profile.nickname || `${profile.first_name} ${profile.last_name}`.trim() || nickname;
      role = profile.profile_type || 'user';
    }

    // Définir la session dans les cookies serveur
    await setSessionCookies('sms-fake-access-token', 'sms-fake-refresh-token', email);

    return NextResponse.json({
      success: true,
      message: "Connexion téléphonique validée.",
      user: {
        email,
        phone,
        nickname,
        role
      }
    });
  } catch (error) {
    console.error("Erreur verify-sms-otp :", error);
    return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
  }
}
