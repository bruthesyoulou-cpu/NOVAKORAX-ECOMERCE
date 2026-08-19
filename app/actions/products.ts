'use server';

import { supabase } from '@/utils/supabaseClient';
import { productCreationSchema } from '@/lib/validations/admin';
import { assertAdmin } from './guard';

/**
 * Crée et publie un produit de manière sécurisée dans la base de données Supabase.
 * Seul un administrateur connecté peut exécuter cette Server Action.
 */
export async function publishProduct(productData: {
  shopId: string;
  name: string;
  price: number;
  stock: number;
  description?: string;
  status?: 'draft' | 'published';
  category?: string;
  imageUrl?: string;
  sizes?: string;
  colors?: string;
  isCollector?: boolean;
  blockchainHash?: string;
}) {
  try {
    // 1. Validation de sécurité (Accès Admin)
    await assertAdmin();

    // 2. Validation Zod des paramètres requis
    const validated = productCreationSchema.parse({
      shopId: productData.shopId,
      name: productData.name,
      price: productData.price,
      stock: productData.stock,
      description: productData.description || 'Produit de qualité supérieure Novakorax.',
      category: productData.category,
      imageUrl: productData.imageUrl,
      sizes: productData.sizes,
      colors: productData.colors,
      isCollector: productData.isCollector,
      blockchainHash: productData.blockchainHash,
    });

    // 3. Enregistrement dans Supabase
    const { data, error } = await supabase
      .from('products')
      .insert({
        shop_id: validated.shopId,
        name: validated.name,
        price: validated.price,
        stock: validated.stock,
        description: validated.description,
        status: productData.status || 'published', // 'published' ou 'draft'
        category: validated.category || null,
        image_url: validated.imageUrl || null,
        sizes: validated.sizes || null,
        colors: validated.colors || null,
        is_collector: validated.isCollector || false,
        blockchain_hash: validated.blockchainHash || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Erreur d'insertion produit Supabase :", error.message);
      return { success: false, error: error.message };
    }

    return {
      success: true,
      product: data
    };
  } catch (err: any) {
    console.error("Erreur inattendue dans publishProduct :", err);
    return { success: false, error: err.message || "Une erreur interne est survenue." };
  }
}
