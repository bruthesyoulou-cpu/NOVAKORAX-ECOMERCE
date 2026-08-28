import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '@/utils/supabaseClient';

/**
 * ⚡ GESTIONNAIRE DE CANAUX WEBSOCKETS MUTUALISÉS (Zero-Dependency Singleton Pool)
 * Élimine les connexions WebSockets en doublon et les fuites de mémoire.
 */
export class RealtimeSocketPool {
  private static pool: { [channelName: string]: { channel: RealtimeChannel; refCount: number } } = {};

  /**
   * Récupère ou crée un canal mutualisé et incrémente son compteur de référence.
   */
  public static acquireChannel(channelName: string): RealtimeChannel {
    if (!this.pool[channelName]) {
      const channel = supabase.channel(channelName);
      this.pool[channelName] = {
        channel,
        refCount: 1
      };
      console.log(`🔌 [SocketPool] Canal créé et connecté : ${channelName}`);
    } else {
      this.pool[channelName].refCount += 1;
      console.log(`🔌 [SocketPool] Canal mutualisé acquis : ${channelName} (Ref Count: ${this.pool[channelName].refCount})`);
    }
    return this.pool[channelName].channel;
  }

  /**
   * Libère un canal et décrémente son compteur de référence. 
   * Le canal est physiquement fermé s'il n'y a plus aucun écouteur actif.
   */
  public static releaseChannel(channelName: string) {
    const entry = this.pool[channelName];
    if (!entry) return;

    entry.refCount -= 1;
    if (entry.refCount <= 0) {
      supabase.removeChannel(entry.channel);
      delete this.pool[channelName];
      console.log(`🔌 [SocketPool] Canal fermé et libéré : ${channelName}`);
    } else {
      console.log(`🔌 [SocketPool] Canal relâché : ${channelName} (Ref Count: ${entry.refCount})`);
    }
  }

  /**
   * Récupère un canal WebSocket strictement isolé par rôle (`admin:channel`, `vendor:channel`, `courier:channel`, `customer:channel`).
   */
  public static acquireRoleChannel(role: 'admin' | 'vendor' | 'courier' | 'customer' | string, subTopic: string = 'main'): RealtimeChannel {
    const roleChannelMap: Record<string, string> = {
      admin: 'admin:channel',
      super_admin: 'admin:channel',
      vendor: 'vendor:channel',
      courier: 'courier:channel',
      client: 'customer:channel',
      user: 'customer:channel',
    };

    const rolePrefix = roleChannelMap[role] || `${role}:channel`;
    const fullChannelName = `${rolePrefix}:${subTopic}`;
    return this.acquireChannel(fullChannelName);
  }

  /**
   * Libère tous les canaux actifs du pool (fermeture globale lors de la déconnexion).
   */
  public static removeAllChannels() {
    console.log("🔌 [SocketPool] Fermeture globale de tous les canaux WebSockets...");
    for (const channelName of Object.keys(this.pool)) {
      const entry = this.pool[channelName];
      if (entry) {
        supabase.removeChannel(entry.channel);
      }
    }
    this.pool = {};
  }
}
