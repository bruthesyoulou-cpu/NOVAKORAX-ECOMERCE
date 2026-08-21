import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sanitize } from '@/utils/sanitizer';

// Schéma de validation pour le numéro de téléphone
const sendOtpSchema = z.object({
  phone: z.string().min(10, { message: 'Le numéro de téléphone doit comporter au moins 10 caractères.' }).trim(),
});

// Store global pour éviter le reset lors des hot reloads en mode dev
const globalForOtp = global as unknown as {
  otpStore: Map<string, { otp: string; expiresAt: number }>
};
if (!globalForOtp.otpStore) {
  globalForOtp.otpStore = new Map();
}
export const otpStore = globalForOtp.otpStore;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sanitizedBody = sanitize(body);

    const parsed = sendOtpSchema.safeParse(sanitizedBody);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { phone } = parsed.data;

    // Générer un code OTP à 6 chiffres
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Expire dans 5 minutes
    const expiresAt = Date.now() + 5 * 60 * 1000;

    otpStore.set(phone, { otp, expiresAt });

    // Simulation de l'envoi du SMS
    console.log(`[SMS OTP SIMULATION] SMS envoyé à ${phone} : Votre code d'activation est ${otp} (Valable 5 minutes)`);

    return NextResponse.json({
      success: true,
      message: "Code OTP généré et envoyé avec succès.",
      otp // Renvoyé pour la simulation/maquette client
    });
  } catch (error) {
    console.error("Erreur send-otp :", error);
    return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
  }
}
