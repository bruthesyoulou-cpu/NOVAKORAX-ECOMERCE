'use server';

import { supabase } from '@/utils/supabaseClient';
import { generateSessionCode } from '@/utils/generateSessionCode';

/**
 * Active le mode collaboratif sur un panier existant et génère un code de session.
 * @param cartId L'UUID du panier
 * @param hostUserId L'UUID de l'hôte
 */
export async function createCollabSession(cartId: string, hostUserId: string) {
  try {
    if (!cartId || !hostUserId) {
      return { success: false, error: "Identifiants du panier ou de l'hôte manquants." };
    }

    const sessionCode = generateSessionCode();

    // Mise à jour du panier dans Supabase
    const { data, error } = await supabase
      .from('carts')
      .update({
        is_collective: true,
        share_token: sessionCode,
        status: 'active'
      })
      .eq('id', cartId)
      .eq('host_user_id', hostUserId)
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
    if (!sessionCode) {
      return { success: false, error: "Code de session manquant." };
    }

    const { data, error } = await supabase
      .from('carts')
      .select('*')
      .eq('share_token', sessionCode)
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
