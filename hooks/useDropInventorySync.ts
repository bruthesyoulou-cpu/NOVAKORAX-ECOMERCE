import { useState, useEffect } from 'react';
import { RealtimeSocketPool } from '@/utils/realtimePool';

/**
 * ⚡ HOOK DE SYNCHRONISATION EN DIRECT DES DROPS D'INVENTAIRE (High-Scale Drop Sync)
 * Écoute le canal de diffusion Broadcast spécifique à un Drop pour mettre à jour la jauge
 * de stock en mémoire vive pour des milliers d'utilisateurs simultanés sans requêtes SQL.
 */
export function useDropInventorySync(dropId: string, initialStock: number) {
  const [stock, setStock] = useState<number>(initialStock);

  useEffect(() => {
    if (!dropId) return;

    const channelName = `drop_inventory:${dropId}`;
    const channel = RealtimeSocketPool.acquireChannel(channelName);

    // Écouter les diffusions de mise à jour de stock du Drop
    channel
      .on('broadcast', { event: 'stock_update' }, (payload: any) => {
        const newStock = payload.payload?.stock;
        if (typeof newStock === 'number') {
          setStock(newStock);
        }
      })
      .subscribe();

    return () => {
      // Nettoyer et libérer le canal
      RealtimeSocketPool.releaseChannel(channelName);
    };
  }, [dropId]);

  return stock;
}

