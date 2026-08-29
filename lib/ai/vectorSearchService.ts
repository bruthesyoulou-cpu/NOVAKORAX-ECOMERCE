import { supabase } from '@/utils/supabaseClient';

export interface SimilarProductResult {
  id: string;
  title: string;
  price_fcfa: number;
  model_3d_url?: string;
  visual_tags?: string[];
  similarity: number;
}

/**
 * 👁️ SERVICE DE RECHERCHE VECTORIELLE HNSW (COSINE DISTANCE)
 * Interroge l'extension pgvector sur Supabase pour la recherche par photo et sémantique.
 */
export async function searchSimilarProductsByVector(
  embedding512: number[],
  threshold = 0.60,
  limit = 8,
  shopId?: string
): Promise<SimilarProductResult[]> {
  try {
    const { data, error } = await supabase.rpc('search_similar_products', {
      query_embedding: embedding512,
      match_threshold: threshold,
      match_count: limit,
      filter_shop_id: shopId || null
    });

    if (error) {
      console.warn("Notice recherche vectorielle RPC Supabase (Mode secours actif) :", error.message);
      return [];
    }

    return (data || []).map((p: any) => ({
      id: p.id,
      title: p.title || 'Article Streetwear',
      price_fcfa: Number(p.price_fcfa || 0),
      model_3d_url: p.model_3d_url,
      visual_tags: p.visual_tags || [],
      similarity: Number(p.similarity || 0)
    }));
  } catch (err) {
    console.error("Erreur de recherche vectorielle :", err);
    return [];
  }
}
