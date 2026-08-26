/**
 * ⚡ WEBSOCKET HUB DE MULTI-DIFFUSION EN TEMPS RÉEL — NOVAKORAX
 * Gère la communication bidirectionnelle pour le chat, la géolocalisation et les paniers collaboratifs.
 */

import { RealtimeChannel } from '@supabase/supabase-js';
import { RealtimeSocketPool } from '@/utils/realtimePool';

export type HubChannelType = 'chat' | 'cart' | 'gps' | 'drops';

export class WebSocketHub {
  private static instance: WebSocketHub;
  private activeChannels: Map<string, RealtimeChannel> = new Map();

  private constructor() {}

  public static getInstance(): WebSocketHub {
    if (!WebSocketHub.instance) {
      WebSocketHub.instance = new WebSocketHub();
    }
    return WebSocketHub.instance;
  }

  /**
   * Rejoint un canal temps réel mutualisé via le pool
   */
  public joinChannel(type: HubChannelType, id: string, onMessage: (payload: any) => void): RealtimeChannel {
    const channelName = `nkx_${type}_${id}`;
    
    // Acquérir le canal depuis le pool de sockets
    const channel = RealtimeSocketPool.acquireChannel(channelName);

    // S'abonner aux événements de broadcast temps réel
    channel
      .on('broadcast', { event: 'message' }, (response) => {
        onMessage(response.payload);
      })
      .subscribe((status) => {
        console.log(`🔌 [WebSocketHub] Statut d'abonnement canal "${channelName}" : ${status}`);
      });

    this.activeChannels.set(channelName, channel);
    return channel;
  }

  /**
   * Émet/diffuse un message sur un canal spécifique
   */
  public async broadcast(type: HubChannelType, id: string, payload: any): Promise<boolean> {
    const channelName = `nkx_${type}_${id}`;
    const channel = this.activeChannels.get(channelName);

    if (!channel) {
      console.warn(`⚠️ [WebSocketHub] Tentative de diffusion sur un canal inactif : ${channelName}`);
      return false;
    }

    try {
      await channel.send({
        type: 'broadcast',
        event: 'message',
        payload
      });
      return true;
    } catch (err) {
      console.error(`❌ [WebSocketHub] Échec de diffusion sur ${channelName} :`, err);
      return false;
    }
  }

  /**
   * Quitte et libère proprement un canal
   */
  public leaveChannel(type: HubChannelType, id: string): void {
    const channelName = `nkx_${type}_${id}`;
    this.activeChannels.delete(channelName);
    RealtimeSocketPool.releaseChannel(channelName);
  }

  /**
   * Libère toutes les connexions actives
   */
  public disconnectAll(): void {
    this.activeChannels.clear();
    RealtimeSocketPool.removeAllChannels();
  }
}
