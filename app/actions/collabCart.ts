'use server';

import { supabase } from '@/utils/supabaseClient';
import crypto from 'crypto';

/**
 * Génère un lien de partage sécurisé pour rendre un panier collectif.
 * @param cartId L'UUID du panier à partager
 * @param hostUserId L'UUID de l'hôte qui demande le partage
 */
export async function generateShareLink(cartId: string, hostUserId: string) {
  try {
    if (!cartId || !hostUserId) {
      return { success: false, error: "Identifiants du panier ou de l'hôte manquants." };
    }

    // 1. Génération d'un token aléatoire sécurisé (32 caractères héxadécimaux)
    const shareToken = crypto.randomBytes(16).toString('hex');

    // 2. Mise à jour dans Supabase
    // On passe le panier en mode collectif et on lui attribue le jeton unique
    const { data, error } = await supabase
      .from('carts')
      .update({
        is_collective: true,
        share_token: shareToken,
        status: 'active'
      })
      .eq('id', cartId)
      .eq('host_user_id', hostUserId)
      .select()
      .single();

    if (error) {
      console.error("Erreur Supabase lors de la génération du lien:", error.message);
      return { success: false, error: error.message };
    }

    // 3. Retourne le jeton généré et les infos du panier mis à jour
    return {
      success: true,
      shareToken,
      cart: data
    };
  } catch (err: any) {
    console.error("Erreur inattendue dans la Server Action generateShareLink:", err);
    return { success: false, error: err.message || "Une erreur interne est survenue." };
  }
}
