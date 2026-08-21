"use client";

import { useState } from "react";
import { supabase } from "@/utils/supabaseClient";
import { toast } from "sonner";

export type RegisterMethod = "google" | "phone" | "email";

export function useRegisterFlow() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inscription Google OAuth
  const signUpWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error: oAuthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/market`,
        },
      });
      if (oAuthError) throw oAuthError;
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erreur lors de la connexion Google.");
      toast.error(err.message || "Impossible de se connecter avec Google.");
    } finally {
      setLoading(false);
    }
  };

  // Inscription par Téléphone - Étape 1 : Envoi de l'OTP
  const sendPhoneSignUpOtp = async (phone: string) => {
    setLoading(true);
    setError(null);
    try {
      // Simulation ou appel effectif à l'API backend de validation / Supabase
      const response = await fetch("/api/auth/phone/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Échec d'envoi du code de validation.");
      }
      toast.success(`📱 Code envoyé sur ${phone} !`);
      return { success: true, simulatedOtp: data.otp };
    } catch (err: any) {
      console.error(err);
      setError(err.message);
      toast.error(err.message);
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  // Inscription par Téléphone - Étape 2 : Vérification de l'OTP
  const verifyPhoneSignUpOtp = async (phone: string, code: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/phone/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Code de validation incorrect.");
      }
      return { success: true };
    } catch (err: any) {
      console.error(err);
      setError(err.message);
      toast.error(err.message);
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  // Inscription Email classique
  const signUpWithEmail = async (name: string, email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nickname: name,
            first_name: name.split(" ")[0] || "",
            last_name: name.split(" ").slice(1).join(" ") || "",
          },
        },
      });

      if (signUpError) throw signUpError;
      return { success: true, session: data.session };
    } catch (err: any) {
      console.error(err);
      setError(err.message);
      toast.error(err.message || "Erreur de création de compte.");
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    signUpWithGoogle,
    sendPhoneSignUpOtp,
    verifyPhoneSignUpOtp,
    signUpWithEmail,
  };
}
