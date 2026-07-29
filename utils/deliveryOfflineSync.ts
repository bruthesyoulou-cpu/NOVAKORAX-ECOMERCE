// Gestionnaire du stockage local et du mode hors-ligne pour Novakorax Delivery

export interface OfflineDeliveryProof {
  orderId: string;
  courierId: string;
  timestamp: number;
  status: 'delivered' | 'pending_sync';
  signatureData?: string; // Base64 de la signature
  photoUri?: string;     // Base64 ou URL locale de la photo
  blockchainHash?: string;
  donationAmount: number;
}

const OFFLINE_QUEUE_KEY = 'novakorax_delivery_offline_queue';

export const DeliveryOfflineManager = {
  // Sauvegarder une preuve de livraison en local si hors ligne
  saveOfflineProof(proof: OfflineDeliveryProof): void {
    try {
      const existingQueue = this.getOfflineQueue();
      existingQueue.push({ ...proof, timestamp: Date.now(), status: 'pending_sync' });
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(existingQueue));
      console.log('📦 Course enregistrée en local (Mode Hors Ligne)');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde hors ligne :', error);
    }
  },

  // Récupérer la file d'attente hors ligne
  getOfflineQueue(): OfflineDeliveryProof[] {
    try {
      if (typeof window === 'undefined') return [];
      const data = localStorage.getItem(OFFLINE_QUEUE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erreur de lecture de la file d’attente :', error);
      return [];
    }
  },

  // Synchroniser la file d'attente dès le retour de la connexion
  async syncWithServer(): Promise<number> {
    const queue = this.getOfflineQueue();
    if (queue.length === 0) return 0;

    console.log(`🔄 Synchronisation de ${queue.length} livraisons en cours...`);
    
    // Simulation d'envoi au serveur / blockchain FHT
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // Vider la file une fois synchronisé avec succès
    localStorage.removeItem(OFFLINE_QUEUE_KEY);
    console.log('✅ Synchronisation réussie avec le serveur NOVAKORAX et la Blockchain FHT.');
    return queue.length;
  },

  // Générer un hash de traçabilité Blockchain FHT simulé
  generateBlockchainHash(orderId: string): string {
    const randomHex = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
    return `fht_block_${orderId}_${randomHex}`;
  }
};