import { z } from 'zod';

// Schéma de complexité du mot de passe (10+ caractères, majuscule, minuscule, chiffre, caractère spécial)
export const passwordSchema = z.string()
  .min(10, { message: "Le mot de passe doit contenir au moins 10 caractères." })
  .regex(/[A-Z]/, { message: "Le mot de passe doit contenir au moins une lettre majuscule." })
  .regex(/[a-z]/, { message: "Le mot de passe doit contenir au moins une lettre minuscule." })
  .regex(/[0-9]/, { message: "Le mot de passe doit contenir au moins un chiffre." })
  .regex(/[^A-Za-z0-9]/, { message: "Le mot de passe doit contenir au moins un caractère spécial." });

// Schéma pour l'inscription d'un utilisateur
export const signupSchema = z.object({
  name: z.string().min(2, { message: "Le nom doit contenir au moins 2 caractères." }).trim(),
  email: z.string().email({ message: "Veuillez fournir une adresse e-mail valide." }).trim().toLowerCase(),
  password: passwordSchema,
  confirmPassword: z.string().min(1, { message: "La confirmation du mot de passe est requise." }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas.",
  path: ["confirmPassword"],
});

// Schéma pour la connexion d'un utilisateur
export const loginSchema = z.object({
  email: z.string().email({ message: "Veuillez fournir une adresse e-mail valide." }).trim().toLowerCase(),
  password: z.string().min(1, { message: "Le mot de passe est requis." }),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
