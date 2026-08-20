'use server';

import { supabase } from '@/utils/supabaseClient';
import { generateSessionCode } from '@/utils/generateSessionCode';
import { z } from 'zod';
import { sanitize } from '@/utils/sanitizer';

const collabSessionSchema = z.object({
  cartId: z.string().uuid({ message: "Le panier doit avoir un UUID valide." }),
  hostUserId: z.string().uuid({ message: "L'hôte doit avoir un UUID valide." }),
});

const joinSessionSchema = z.object({
  sessionCode: z.string()
    .min(5, { message: "Le code de session est trop court." })
    .max(20, { message: "Le code de session est trop long." })
    .regex(/^NKX-[A-Z0-9]+$/, { message: "Le format du code de session est invalide." })
    .trim(),
});

/**
 * Active le mode collaboratif sur un panier existant et génère un code de session.
 * @param cartId L'UUID du panier
 * @param hostUserId L'UUID de l'hôte
 */
export async function createCollabSession(cartId: string, hostUserId: string) {
  try {
    // 1. Sanitisation des entrées
    const sanitizedCartId = sanitize(cartId);
    const sanitizedHostUserId = sanitize(hostUserId);

    // 2. Validation de schéma Zod
    const { cartId: validatedCartId, hostUserId: validatedHostUserId } = collabSessionSchema.parse({
      cartId: sanitizedCartId,
      hostUserId: sanitizedHostUserId,
    });


    const sessionCode = generateSessionCode();

    // Mise à jour du panier dans Supabase
    const { data, error } = await supabase
      .from('carts')
      .update({
        is_collective: true,
        share_token: sessionCode,
        status: 'active'
      })
      .eq('id', validatedCartId)
      .eq('host_user_id', validatedHostUserId)
      .select()
      .single();

    if (error) {
      console.error("Erreur Supabase lors de la création de la session collab:", error.message);
      return { success: false, error: error.message };
    }

    return {
      success: true,
      sessionCode,
      cart: data
    };
  } catch (err: any) {
    console.error("Erreur inattendue dans createCollabSession:", err);
    return { success: false, error: err.message || "Une erreur interne est survenue." };
  }
}

/**
 * Rejoint une session de panier collaboratif existante via son code.
 * @param sessionCode Le code au format NKX-XXXXX
 */
export async function joinCollabSession(sessionCode: string) {
  try {
    // 1. Sanitisation et validation
    const sanitizedCode = sanitize(sessionCode);
    const { sessionCode: validatedCode } = joinSessionSchema.parse({ sessionCode: sanitizedCode });

    const { data, error } = await supabase
      .from('carts')
      .select('*')
      .eq('share_token', validatedCode)
      .eq('is_collective', true)
      .single();

    if (error) {
      console.error("Erreur Supabase lors de la recherche de la session:", error.message);
      return { success: false, error: "Session introuvable ou inactive." };
    }

    return {
      success: true,
      cart: data
    };
  } catch (err: any) {
    console.error("Erreur inattendue dans joinCollabSession:", err);
    return { success: false, error: err.message || "Une erreur interne est survenue." };
  }
}

/**
 * Version existante maintenue pour compatibilité ascendante.
 */
export async function generateShareLink(cartId: string, hostUserId: string) {
  return createCollabSession(cartId, hostUserId);
}
