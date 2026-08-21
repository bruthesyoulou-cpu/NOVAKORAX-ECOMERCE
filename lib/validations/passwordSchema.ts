import { z } from "zod";

/**
 * Calcule la force du mot de passe en temps reel et renvoie un score, un label et une classe de couleur.
 */
export function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Faible" | "Moyen" | "Fort" | "Excellent" | "Très faible";
  color: string;
} {
  if (!password) {
    return { score: 0, label: "Très faible", color: "bg-red-500" };
  }

  let score = 0;
  
  // Regle 1 : Longueur minimum (10 caracteres)
  if (password.length >= 10) score++;
  // Regle 2 : Au moins une majuscule
  if (/[A-Z]/.test(password)) score++;
  // Regle 3 : Au moins un chiffre
  if (/[0-9]/.test(password)) score++;
  // Regle 4 : Au moins un caractere special
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) {
    return { score: 1, label: "Faible", color: "bg-red-500" };
  }
  if (score === 2) {
    return { score: 2, label: "Moyen", color: "bg-amber-500" };
  }
  if (score === 3) {
    return { score: 3, label: "Fort", color: "bg-emerald-500" };
  }
  return { score: 4, label: "Excellent", color: "bg-cyan-500" };
}

/**
 * Schema Zod strict pour la validation de la securite du mot de passe
 */
export const passwordSchema = z
  .string()
  .min(10, { message: "Le mot de passe doit contenir au moins 10 caractères." })
  .refine((val) => /[A-Z]/.test(val), {
    message: "Le mot de passe doit contenir au moins une lettre majuscule.",
  })
  .refine((val) => /[0-9]/.test(val), {
    message: "Le mot de passe doit contenir au moins un chiffre.",
  })
  .refine((val) => /[^A-Za-z0-9]/.test(val), {
    message: "Le mot de passe doit contenir au moins un caractère spécial.",
  });
