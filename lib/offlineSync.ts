'use client';

import { supabase } from '@/utils/supabaseClient';

export interface OfflineAction {
  id: string;
  timestamp: number;
  actionType: 'pickup' | 'dropoff' | 'location_update' | 'status_change';
  data: any;
}

const DB_NAME = 'novakorax_delivery_db';
const STORE_NAME = 'offline_actions';
const DB_VERSION = 1;

// Initialiser IndexedDB de façon asynchrone
function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject('Non disponible côté serveur');
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// 1. Sauvegarder une action hors-ligne
export async function saveOfflineAction(
  actionType: OfflineAction['actionType'],
  data: any
): Promise<void> {
  try {
    const db = await getDB();
    const action: OfflineAction = {
      id: `act_${Math.random().toString(36).substring(2)}_${Date.now()}`,
      timestamp: Date.now(),
      actionType,
      data
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(action);

      request.onsuccess = () => {
        console.log(`[Offline Sync] Action ${actionType} mise en cache IndexedDB.`);
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error("Erreur d'écriture IndexedDB :", err);
  }
}

// 2. Récupérer toutes les actions en attente
export async function getOfflineActions(): Promise<OfflineAction[]> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error("Erreur de lecture IndexedDB :", err);
    return [];
  }
}

// 3. Supprimer une action validée
export async function deleteOfflineAction(id: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error("Erreur de suppression IndexedDB :", err);
  }
}

// 4. Lancer la synchronisation vers Supabase
export async function syncOfflineActions(onProgress?: (msg: string) => void): Promise<number> {
  const actions = await getOfflineActions();
  if (actions.length === 0) return 0;

  console.log(`[Offline Sync] Début de synchronisation de ${actions.length} actions...`);
  if (onProgress) onProgress(`Synchronisation de ${actions.length} actions hors-ligne...`);

  let successCount = 0;

  for (const action of actions) {
    try {
      let success = false;

      switch (action.actionType) {
        case 'status_change':
          // Mettre à jour l'état de service du livreur
          const { error: err1 } = await supabase
            .from('couriers')
            .update({ status: action.data.status })
            .eq('profile_id', action.data.courierId);
          success = !err1;
          break;

        case 'location_update':
          // Mettre à jour les coordonnées GPS du livreur
          const { error: err2 } = await supabase
            .from('couriers')
            .update({
              current_latitude: action.data.latitude,
              current_longitude: action.data.longitude
            })
            .eq('profile_id', action.data.courierId);
          success = !err2;
          break;

        case 'pickup':
          // Colis récupéré à la boutique
          const { error: err3 } = await supabase
            .from('deliveries')
            .update({ status: 'in_transit' })
            .eq('id', action.data.deliveryId);
          success = !err3;
          break;

        case 'dropoff':
          // Commande livrée avec signature & photo
          const { error: err4 } = await supabase
            .from('deliveries')
            .update({
              status: 'delivered',
              signature_url: action.data.signatureData || null,
              photo_url: action.data.photoUri || null,
              client_absent: action.data.clientAbsent || false,
              blockchain_hash: action.data.blockchainHash || null
            })
            .eq('id', action.data.deliveryId);
          success = !err4;
          break;
      }

      if (success || !supabase) {
        // Supprimer du cache local IndexedDB une fois poussé
        await deleteOfflineAction(action.id);
        successCount++;
      }
    } catch (err) {
      console.error(`Erreur de synchro pour l'action ${action.id} :`, err);
    }
  }

  console.log(`[Offline Sync] Synchro terminée. Succès : ${successCount}/${actions.length}`);
  return successCount;
}

// 5. Enregistrer le trigger automatique lors du retour en ligne
if (typeof window !== 'undefined') {
  window.addEventListener('online', async () => {
    console.log("[Offline Sync] Réseau de retour. Lancement de la synchronisation automatique...");
    await syncOfflineActions();
  });
}
