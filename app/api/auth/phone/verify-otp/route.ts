import { NextRequest, NextResponse } from "next/server";
import { otpStore } from "../send-otp/route";
import { supabase } from "@/utils/supabaseClient";

export async function POST(req: NextRequest) {
  try {
    const { phone, code } = await req.json();

    if (!phone || !code) {
      return NextResponse.json(
        { error: "Le numéro de téléphone et le code OTP sont requis." },
        { status: 400 }
      );
    }

    const cleanPhone = phone.trim().replace(/\s+/g, "");

    // 1. Verifier s'il y a un OTP stocke pour ce numero
    const record = otpStore.get(cleanPhone);

    if (!record) {
      return NextResponse.json(
        { error: "Aucun code OTP n'a été généré pour ce numéro." },
        { status: 400 }
      );
    }

    // 2. Verifier l'expiration (5 minutes)
    if (Date.now() > record.expiresAt) {
      otpStore.delete(cleanPhone);
      return NextResponse.json(
        { error: "Le code OTP a expiré (validité de 5 minutes)." },
        { status: 400 }
      );
    }

    // 3. Verifier la correspondance du code
    if (record.otp !== code.trim()) {
      return NextResponse.json(
        { error: "Le code OTP saisi est incorrect." },
        { status: 400 }
      );
    }

    // OTP correct : le consommer (supprimer du store)
    otpStore.delete(cleanPhone);

    // 4. Mettre a jour le statut de verification du telephone dans Supabase Profiles si l'utilisateur existe
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("phone", cleanPhone)
        .single();

      if (profile) {
        await supabase
          .from("profiles")
          .update({ phone_verified: true })
          .eq("id", profile.id);
      }
    } catch (dbErr) {
      // Ignorer l'erreur si table non migree en base locale, la validation OTP prime en mode demo
      console.warn("DB Profiles verification update ignored:", dbErr);
    }

    return NextResponse.json({
      success: true,
      message: "Numéro de téléphone vérifié avec succès.",
    });
  } catch (err: any) {
    console.error("Erreur verify-otp :", err);
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
