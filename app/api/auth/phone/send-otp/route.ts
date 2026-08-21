import { NextRequest, NextResponse } from "next/server";
import { phoneOtpRateLimiter } from "@/lib/rateLimiter";

// Stockage des OTP en memoire pour validation rapide
export const otpStore = new Map<string, { otp: string; expiresAt: number }>();

// Expression reguliere pour la validation du format E.164 (+22177..., +336...)
const E164_REGEX = /^\+[1-9]\d{1,14}$/;

export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();

    if (!phone) {
      return NextResponse.json(
        { error: "Le numéro de téléphone est requis." },
        { status: 400 }
      );
    }

    // 1. Validation du format E.164
    const cleanPhone = phone.trim().replace(/\s+/g, "");
    if (!E164_REGEX.test(cleanPhone)) {
      return NextResponse.json(
        { error: "Le numéro doit être au format international E.164 (ex: +221771234567)." },
        { status: 400 }
      );
    }

    // 2. Application du Rate Limiting
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    
    // Verifier par IP et par Numero de telephone
    const ipLimit = phoneOtpRateLimiter.isRateLimited(`ip_${ip}`);
    const phoneLimit = phoneOtpRateLimiter.isRateLimited(`phone_${cleanPhone}`);

    if (ipLimit.limited || phoneLimit.limited) {
      const resetTime = Math.max(ipLimit.resetTime, phoneLimit.resetTime);
      const secondsLeft = Math.ceil((resetTime - Date.now()) / 1000);
      const minutesLeft = Math.ceil(secondsLeft / 60);

      return NextResponse.json(
        {
          error: `Trop de requêtes. Veuillez réessayer dans ${minutesLeft} minute(s). (Max: 3 envois par heure)`,
        },
        { status: 429 }
      );
    }

    // 3. Generation du code OTP a 6 chiffres
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // Valide 5 minutes

    // 4. Stockage temporaire
    otpStore.set(cleanPhone, { otp, expiresAt });

    console.log(`[SMS Gateway SIMULATION] SMS OTP envoyé à ${cleanPhone} : ${otp}`);

    return NextResponse.json({
      success: true,
      message: "Code de validation envoyé par SMS.",
      otp, // Renvoyé pour faciliter les tests de démo locaux
    });
  } catch (err: any) {
    console.error("Erreur send-otp :", err);
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
