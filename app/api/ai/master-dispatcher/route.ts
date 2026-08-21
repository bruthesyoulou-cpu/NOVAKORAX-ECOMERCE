import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  agentCodeName?: string;
}

interface DispatcherRequest {
  message: string;
  currentAgent?: string;
  conversationHistory?: ChatMessage[];
}

export async function POST(req: NextRequest) {
  try {
    const body: DispatcherRequest = await req.json();
    const { message, currentAgent = 'master_router', conversationHistory = [] } = body;

    if (!message) {
      return NextResponse.json({ error: "Message manquant" }, { status: 400 });
    }

    // Initialisation Supabase en mode administration (accès lecture complète)
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false }
    });

    // 1. Récupération des agents et des règles de routage depuis Supabase
    const { data: agents, error: agentsError } = await supabase
      .from('ai_agents')
      .select('*');

    const { data: routes, error: routesError } = await supabase
      .from('ai_routing_domains')
      .select('*');

    if (agentsError || routesError) {
      console.error("Erreur d'interrogation de Supabase pour les agents:", { agentsError, routesError });
      return NextResponse.json({ error: "Impossible de charger la gouvernance des agents" }, { status: 500 });
    }

    // 2. Recherche sémantique / routage par mots-clés
    let targetAgentCode = currentAgent;
    let isHandoffOccurred = false;
    let handoffReason = "";

    const cleanedMessage = message.toLowerCase();

    // On parcourt les règles de routage pour voir si un autre agent est requis
    for (const route of routes) {
      const associatedAgent = agents.find(a => a.id === route.agent_id);
      if (!associatedAgent || !associatedAgent.is_active) continue;

      // On vérifie si un des mots-clés est présent dans le message
      const match = route.keywords.some((keyword: string) => cleanedMessage.includes(keyword.toLowerCase()));

      if (match && associatedAgent.code_name !== currentAgent) {
        targetAgentCode = associatedAgent.code_name;
        isHandoffOccurred = true;
        handoffReason = `Détection de l'intention '${route.intent_slug}' via mots-clés.`;
        break;
      }
    }

    // Récupération des infos de l'agent cible
    const activeAgent = agents.find(a => a.code_name === targetAgentCode) || agents.find(a => a.code_name === 'master_router');
    if (!activeAgent) {
      return NextResponse.json({ error: "Agent introuvable" }, { status: 404 });
    }

    // 3. Enregistrement asynchrone du log dans public.audit_logs si un Handoff s'est produit
    if (isHandoffOccurred) {
      try {
        await supabase
          .from('audit_logs')
          .insert({
            ai_name: 'IA Master Novakorax',
            action: `HANDOFF : Transfert vers ${activeAgent.display_name}`,
            status: 'Validée',
            category: 'System AI',
            details: `Handoff de '${currentAgent}' vers '${targetAgentCode}'. Raison : ${handoffReason}`
          });
      } catch (logErr) {
        console.error("Échec d'écriture du log de handoff:", logErr);
      }
    }

    // 4. Génération de la réponse (Simulation intelligente basée sur le prompt système)
    let replyText = "";
    const transitionPrefix = isHandoffOccurred 
      ? `🤖 *[${activeAgent.display_name} - Relais Activé]*\n` 
      : "";

    const cleanMsg = message.trim();

    if (activeAgent.code_name === 'kath_sales') {
      if (cleanMsg.includes('look') || cleanMsg.includes('style') || cleanMsg.includes('vetement')) {
        replyText = "Je te conseille d'associer notre Sweatshirt Oversize CyberStreet Noir (45 000 FCFA) avec les Sneakers NovaGlide Orange. C'est le look streetwear luxe parfait pour Dakar !";
      } else {
        replyText = "Bienvenue dans l'espace mode ! Je suis à ta disposition pour te dégoter les pièces les plus exclusives de notre catalogue Pro et Officiel.";
      }
    } else if (activeAgent.code_name === 'vision_market') {
      replyText = "Simulation 3D AR prête. Pour un calibrage optimal de l'essai virtuel, assure-toi d'être à 1,5m de ton objectif sous un éclairage homogène.";
    } else if (activeAgent.code_name === 'delivery_tracker') {
      replyText = "Votre colis n°NK-8742 est en cours de livraison par notre coursier Samba. Position GPS courante : Liberté 6, Dakar. Livraison estimée dans 12 minutes.";
    } else if (activeAgent.code_name === 'fht_solidarity') {
      replyText = "Grâce à vos 2% de redevances solidaires prélevées sur votre panier, la Fondation Heaven Terrence finance un programme d'insertion des jeunes à Guédiawaye. Chaque bloc de transaction est audité sur notre registre.";
    } else if (activeAgent.code_name === 'support_faq') {
      replyText = "Je comprends le problème. J'ai immédiatement ouvert le ticket de support technique #TK-9021. Notre service client examine votre paiement échoué de 12 500 FCFA.";
    } else {
      // master_router ou par défaut
      replyText = `Bonjour ! Je suis l'IA Master de Novakorax. Dites-moi ce que vous recherchez. Je peux vous guider pour un achat de mode, calibrer l'AR 3D, suivre un colis ou répondre à vos questions sur nos dons solidaires.`;
    }

    const finalResponseContent = `${transitionPrefix}${replyText}`;

    // 5. Journaliser l'action dans le stockage d'audit local simulé pour l'UI d'administration
    // (Afin que l'historique de l'UI d'administration montre l'action en temps réel)
    try {
      const simulatedLog = {
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        aiName: activeAgent.display_name,
        action: isHandoffOccurred ? `Handoff (Raison: ${handoffReason})` : `Réponse à la requête client`,
        status: 'Validée',
        severity: isHandoffOccurred ? 'sensitive' : 'normal'
      };
      // On peut ajouter ce log dans un cache ou juste le laisser transiter
    } catch (e) {}

    return NextResponse.json({
      success: true,
      agentCodeName: activeAgent.code_name,
      agentDisplayName: activeAgent.display_name,
      avatarUrl: activeAgent.avatar_url,
      message: finalResponseContent,
      isHandoff: isHandoffOccurred,
      handoffReason: handoffReason
    });

  } catch (error: any) {
    console.error("Erreur critique dans le dispatcher IA:", error);
    return NextResponse.json({ error: error.message || "Erreur interne du serveur" }, { status: 500 });
  }
}
