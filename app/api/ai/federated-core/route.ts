import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';
import { MasterBridgeFederation, AiAgentTelemetry } from '@/lib/ai/masterBridgeFederation';

// Interface typée pour le contexte fédéré IA
interface FederatedUser {
  id?: string;
  nickname?: string;
  email?: string;
  role?: string;
  profile_type?: string;
}

interface CourierDetails {
  status?: 'online' | 'offline' | string;
  is_online?: boolean;
  vehicle_type?: string;
  current_mission_id?: string;
  badge?: string;
  rating?: number;
  total_deliveries?: number;
}

export interface FederatedMergedContext {
  client_service: "kath" | "vision" | "culture_tutor" | "market_recommender";
  user?: FederatedUser;
  courier_details?: CourierDetails;
  telemetry?: Record<string, unknown>;
  [key: string]: any; // Permet l'extension dynamique
}

interface FederatedRequest {
  service_id: 'kath' | 'vision' | 'culture_tutor' | 'market_recommender';
  message: string;
  userId?: string;
  multimodal_payload?: {
    image_base64?: string;
    nfc_serial?: string;
  };
  context_override?: Record<string, any>;
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();

  try {
    const body: FederatedRequest = await req.json();
    const { service_id, message, userId = '', multimodal_payload = {}, context_override = {} } = body;

    // 1. Validation de l'authentification de service
    const validServices = ['kath', 'vision', 'culture_tutor', 'market_recommender'];
    if (!service_id || !validServices.includes(service_id)) {
      return NextResponse.json({ 
        success: false, 
        error: "Identifiant de service (service_id) invalide ou non autorisé dans la fédération." 
      }, { status: 400 });
    }

    if (!message && !multimodal_payload.image_base64 && !multimodal_payload.nfc_serial) {
      return NextResponse.json({ 
        success: false, 
        error: "Contenu de requête manquant (message ou payload multimodal requis)." 
      }, { status: 400 });
    }

    // 2. Récupérer l'instance fédérée et construire le contexte global injecté par l'IA Master
    const federation = MasterBridgeFederation.getInstance();
    const federatedContext = await federation.getFederatedContext(userId);
    
    // Fusionner les surcharges de contexte spécifiques envoyées par le client
    const mergedContext: FederatedMergedContext = {
      ...federatedContext,
      ...context_override,
      client_service: service_id
    };

    // 3. Simuler le traitement cognitif de la sous-IA spécifique sous supervision de l'IA Master
    let replyText = '';
    let responseMetadata: Record<string, any> = {};

    switch (service_id) {
      case 'kath':
        // Assistance Logistique & Dispatching intelligent
        replyText = `🤖 [IA KATH - Logistique] Bonjour ${mergedContext.user?.nickname || 'Livreur'}. J'ai analysé votre profil de coursier (${mergedContext.courier_details?.badge || 'Standard'}). `;
        if (mergedContext.courier_details?.status === 'offline') {
          replyText += "Attention : vous êtes actuellement marqué comme HORS-LIGNE. Pensez à activer le toggle de présence pour recevoir les tournées.";
        } else {
          replyText += "Votre GPS est actif et connecté. L'itinéraire vers vos 2 livraisons actives (Marcory et Plateau) est optimisé et fluide.";
        }
        responseMetadata = {
          domain: 'logistics_assistance',
          actions_required: mergedContext.courier_details?.status === 'offline' ? ['enable_wake_lock', 'go_online'] : []
        };
        break;

      case 'vision':
        // Analyse visuelle / NFC / fitting AR
        if (multimodal_payload.nfc_serial) {
          replyText = `🔍 [IA Vision - NFC] Passeport numérique lu pour la puce ${multimodal_payload.nfc_serial}. Certificat d'authenticité Novakorax validé à 100% sur la Blockchain Heaven Terrence.`;
          responseMetadata = { verified_authentic: true, blockchain_seal: '0xabc123789fed' };
        } else if (multimodal_payload.image_base64) {
          replyText = `📸 [IA Vision - Caméra] Analyse de l'image streetwear effectuée. Détection d'un Hoodie Novakorax (Coloris Or Solaire, édition FHT). Correspondance visuelle établie à 98% avec la collection officielle.`;
          responseMetadata = { confidence: 0.98, detected_colors: ['#D4AF37', '#030712'] };
        } else {
          replyText = `📸 [IA Vision] En attente de flux d'image ou de signal NFC.`;
        }
        break;

      case 'culture_tutor':
        // Traducteur et Tuteur de langues africaines (Wolof, Lingala, Swahili)
        const cleanMsg = message.toLowerCase();
        if (cleanMsg.includes('traduis') || cleanMsg.includes('signifie') || cleanMsg.includes('bonjour')) {
          replyText = `🌍 [IA Tuteur] Mbote ! En Lingala, "Mbote" est la salutation standard. En Wolof, on dira "Nanga def". Ces expressions véhiculent le respect et la convivialité caractéristiques de nos espaces communautaires.`;
          responseMetadata = { main_language: 'Lingala', secondary_language: 'Wolof' };
        } else {
          replyText = `🌍 [IA Tuteur] Prêt à traduire vos messages ou à vous guider dans la prononciation des expressions culturelles Novakorax. Écrivez par exemple "Bonjour en Swahili".`;
          responseMetadata = { supported_languages: ['Wolof', 'Lingala', 'Swahili', 'Lari'] };
        }
        break;

      case 'market_recommender':
        // Recommandation intelligente et personnalisée sur la boutique
        const userType = mergedContext.user?.profile_type || 'client';
        replyText = `🛒 [IA Recommandation] Bonjour ${mergedContext.user?.nickname || 'Client'}. `;
        if (mergedContext.active_carts && mergedContext.active_carts.length > 0) {
          replyText += `J'ai détecté un panier collaboratif actif (${mergedContext.active_carts[0].id}). N'oubliez pas que l'achat groupé Novakorax débloque une réduction solidaire FHT de 15%. Je vous suggère d'ajouter le Hoodie Noir Platine pour compléter votre look !`;
        } else {
          replyText += "D'après vos préférences de style, nos pièces en Or Solaire (#D4AF37) et Cyan Néo-Futuriste (#00F0FF) sont très prisées cette semaine. Jetez un œil aux nouveaux T-shirts brodés !";
        }
        responseMetadata = {
          recommended_items: ['Hoodie Noir Platine', 'T-shirt Or Solaire'],
          discount_available: true
        };
        break;
    }

    const duration = Date.now() - startTime;

    // 4. Enregistrer la télémétrie asynchrone pour le monitoring centralisé de l'IA Master
    const telemetryUpdate: AiAgentTelemetry = {
      service_id,
      status: 'idle',
      last_query_ms: Date.now(),
      processed_tokens_count: Math.floor(message.length / 4) + 10,
      response_time_ms: duration,
      memory_usage_kb: Math.floor(Math.random() * 2000) + 8000 // Simulation d'usage mémoire
    };
    federation.registerTelemetry(telemetryUpdate);

    // 5. Journalisation d'audit dans public.audit_logs
    try {
      await supabase
        .from('audit_logs')
        .insert({
          ai_name: 'IA Master Novakorax',
          action: `FEDERATION_QUERY : ${service_id.toUpperCase()}`,
          status: 'Validée',
          category: 'System AI',
          details: `Requête dispatchée vers ${service_id}. Latence : ${duration}ms. Tokens : ${telemetryUpdate.processed_tokens_count}`
        });
    } catch (logErr) {
      console.warn("[FederatedCore] Échec d'enregistrement du journal d'audit :", logErr);
    }

    // 6. Retourner la réponse structurée et le contexte global à jour
    return NextResponse.json({
      success: true,
      service_id,
      response: replyText,
      metadata: responseMetadata,
      federation: {
        shared_context: federation.getSharedContext(),
        telemetry: federation.getTelemetry(),
        merged_context: mergedContext
      }
    });

  } catch (err: any) {
    console.error("[FederatedCore] Erreur serveur :", err);
    return NextResponse.json({ 
      success: false, 
      error: err.message || 'Erreur interne lors du traitement fédéré.' 
    }, { status: 500 });
  }
}
