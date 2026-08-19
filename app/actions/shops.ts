'use server';

import { supabase } from '@/utils/supabaseClient';

/**
 * Récupère de manière sécurisée les informations détaillées d'une boutique.
 * @param shopId L'identifiant unique (UUID) de la boutique
 */
export async function fetchShopDetails(shopId: string) {
  try {
    if (!shopId) {
      return { success: false, error: "Identifiant de la boutique manquant." };
    }

    const { data, error } = await supabase
      .from('shops')
      .select(`
        id,
        owner_id,
        name,
        status,
        logo_url,
        banner_url,
        contact_email,
        phone,
        description,
        social_links,
        subscription_plan,
        physical_address,
        created_at
      `)
      .eq('id', shopId)
      .single();

    if (error) {
      console.error("Erreur Supabase dans fetchShopDetails :", error.message);
      return { success: false, error: error.message };
    }

    return {
      success: true,
      shop: data
    };
  } catch (err: any) {
    console.error("Erreur inattendue dans la Server Action fetchShopDetails :", err);
    return { success: false, error: err.message || "Une erreur interne est survenue." };
  }
}
