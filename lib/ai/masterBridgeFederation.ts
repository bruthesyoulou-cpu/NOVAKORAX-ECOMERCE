import { supabase } from '@/utils/supabaseClient';

export interface AiAgentTelemetry {
  service_id: 'kath' | 'vision' | 'culture_tutor' | 'market_recommender';
  status: 'idle' | 'busy' | 'offline';
  last_query_ms: number;
  memory_usage_kb?: number;
  processed_tokens_count?: number;
  response_time_ms?: number;
}

export class MasterBridgeFederation {
  private static instance: MasterBridgeFederation;
  private telemetryStore: Map<string, AiAgentTelemetry> = new Map();
  private sharedContext: Record<string, any> = {};

  private constructor() {
    // Initialisation par défaut de la télémétrie des sous-agents
    const services: AiAgentTelemetry['service_id'][] = ['kath', 'vision', 'culture_tutor', 'market_recommender'];
    services.forEach(service => {
      this.telemetryStore.set(service, {
        service_id: service,
        status: 'idle',
        last_query_ms: Date.now(),
        memory_usage_kb: 8192, // 8MB par défaut
        processed_tokens_count: 0,
        response_time_ms: 120
      });
    });
  }

  public static getInstance(): MasterBridgeFederation {
    if (!MasterBridgeFederation.instance) {
      MasterBridgeFederation.instance = new MasterBridgeFederation();
    }
    return MasterBridgeFederation.instance;
  }

  /**
   * Enregistre ou met à jour la télémétrie en temps réel d'un sous-agent
   */
  public registerTelemetry(telemetry: AiAgentTelemetry) {
    const existing = this.telemetryStore.get(telemetry.service_id) || {};
    this.telemetryStore.set(telemetry.service_id, {
      ...existing,
      ...telemetry,
      last_query_ms: Date.now()
    } as AiAgentTelemetry);
  }

  /**
   * Retourne la télémétrie consolidée de tous les sous-agents IA
   */
  public getTelemetry(): AiAgentTelemetry[] {
    return Array.from(this.telemetryStore.values());
  }

  /**
   * Récupère le contexte global partagé
   */
  public getSharedContext(): Record<string, any> {
    return this.sharedContext;
  }

  /**
   * Met à jour le contexte global partagé
   */
  public updateSharedContext(key: string, value: any): void {
    this.sharedContext[key] = value;
  }

  /**
   * Construit dynamiquement un contexte fédéré enrichi
   * Récupère de façon transversale les infos Profil (Boutique, Market, Fondation, Logistique)
   */
  public async getFederatedContext(userId: string): Promise<Record<string, any>> {
    const context: Record<string, any> = {
      timestamp: Date.now(),
      platform_mode: 'active',
      fondation_donation_multiplier: 1.02 // 2% reversés Fondation Heaven Terrence (FHT)
    };

    if (!userId) return context;

    try {
      // 1. Informations de base du Profil
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profile) {
        context.user = {
          id: userId,
          nickname: profile.nickname,
          profile_type: profile.profile_type || 'client',
          security_totp_enabled: profile.security_totp_enabled || false,
          security_webauthn_enabled: profile.security_webauthn_enabled || false
        };

        // 2. Si l'utilisateur est un livreur (courier), injecter les statistiques et états de livraison
        if (profile.profile_type === 'courier' || profile.profile_type === 'admin') {
          const { data: courier } = await supabase
            .from('couriers')
            .select('*')
            .eq('profile_id', userId)
            .maybeSingle();

          if (courier) {
            context.courier_details = {
              id: courier.id,
              badge: courier.badge,
              rating: courier.rating,
              total_deliveries: courier.total_deliveries,
              status: courier.status
            };
          }
        }

        // 3. Si l'utilisateur possède un panier d'achat actif (Market/Boutique)
        const { data: activeCarts } = await supabase
          .from('carts')
          .select('*')
          .eq('host_user_id', userId)
          .eq('status', 'active');

        if (activeCarts && activeCarts.length > 0) {
          context.active_carts = activeCarts.map(cart => ({
            id: cart.id,
            is_collective: cart.is_collective,
            share_token: cart.share_token
          }));
        }
      }
    } catch (err) {
      console.warn("[MasterBridgeFederation] Échec d'enrichissement du contexte :", err);
    }

    return context;
  }
}
