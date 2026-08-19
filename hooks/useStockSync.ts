import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';

/**
 * 📦 HOOK DE SYNCHRONISATION DU STOCK EN TEMPS RÉEL
 * Se connecte aux changements Postgres CDC de Supabase pour mettre à jour instantanément
 * la jauge de stock d'un produit (ou drop) dès qu'une modification survient en base de données.
 */
export function useStockSync(productId: string, initialStock: number) {
  const [stock, setStock] = useState<number>(initialStock);

  useEffect(() => {
    if (!productId) return;

    // Abonnement direct au canal CDC PostgreSQL filtré par ID produit
    const channel = supabase
      .channel(`product_stock_cdc:${productId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'products',
          filter: `id=eq.${productId}`
        },
        (payload: any) => {
          if (payload.new && typeof payload.new.stock === 'number') {
            setStock(payload.new.stock);
          }
        }
      )
      .subscribe();

    return () => {
      // Désinscription lors du démontage du composant
      supabase.removeChannel(channel);
    };
  }, [productId]);

  return stock;
}
