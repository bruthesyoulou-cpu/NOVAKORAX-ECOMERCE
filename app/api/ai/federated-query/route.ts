import { NextResponse } from 'next/server';
import { MasterOrchestrator, AgentMessage } from '@/lib/ai/masterOrchestrator';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, userId, role = 'client', currentContext = {} } = body;

    if (!query) {
      return NextResponse.json({ error: 'La requête "query" est obligatoire.' }, { status: 400 });
    }

    const orchestrator = MasterOrchestrator.getInstance();

    // 1. Déterminer l'agent cible le plus adapté (routage intelligent de la fédération)
    let recipient: 'kath' | 'vision' | 'tuteur' = 'kath';
    const lowerQuery = query.toLowerCase();

    if (
      lowerQuery.includes('scan') ||
      lowerQuery.includes('photo') ||
      lowerQuery.includes('image') ||
      lowerQuery.includes('ar') ||
      lowerQuery.includes('caméra')
    ) {
      recipient = 'vision';
    } else if (
      lowerQuery.includes('traduire') ||
      lowerQuery.includes('wolof') ||
      lowerQuery.includes('lingala') ||
      lowerQuery.includes('lari') ||
      lowerQuery.includes('swahili') ||
      lowerQuery.includes('langue') ||
      lowerQuery.includes('culture')
    ) {
      recipient = 'tuteur';
    }

    // 2. Dispatcher le message vers l'agent fédéré
    const messageId = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const queryMessage: AgentMessage = {
      id: messageId,
      sender: 'master',
      recipient,
      type: 'query',
      payload: { query, userId, currentContext },
      timestamp: Date.now()
    };

    orchestrator.dispatchMessage(queryMessage);

    // 3. Simuler le traitement de l'agent worker fédéré et générer une réponse contextuelle
    let responseText = '';
    let extraData: any = {};

    if (recipient === 'kath') {
      responseText = `[IA Kath] Bonjour ! J'ai analysé votre profil Novakorax. D'après vos habitudes de style, je vous suggère notre dernière Casquette Snapback Solar Pro. De plus, n'oubliez pas que l'achat groupé vous permet d'économiser 15% !`;
      extraData = { suggestedProducts: ['Casquette Snapback Solar Pro'], promoMultiplier: 1.15 };
    } else if (recipient === 'vision') {
      responseText = `[IA Vision] Analyse d'image lancée. J'ai détecté un vêtement streetwear de type Sweat à Capuche avec des motifs géométriques dorés. Recherche par similarité vectorielle : 94% de correspondance avec notre collection Novakorax Premium.`;
      extraData = { detectedCategory: 'Sweat', confidence: 0.94 };
    } else if (recipient === 'tuteur') {
      responseText = `[IA Tuteur] Mbote ! En Lingala, "Sango nini" signifie "Quelles sont les nouvelles ?". C'est l'expression la plus courante à Kinshasa et Brazzaville. Pour le Wolof, utilisez plutôt "Nanga def".`;
      extraData = { detectedLanguage: recipient === 'tuteur' ? 'Lingala/Wolof' : 'Général' };
    }

    // Mettre à jour l'historique de la fédération avec la réponse de l'agent
    const responseMessage: AgentMessage = {
      id: `resp-${Date.now()}`,
      sender: recipient,
      recipient: 'master',
      type: 'response',
      payload: { text: responseText, extraData },
      timestamp: Date.now()
    };
    orchestrator.dispatchMessage(responseMessage);

    // 4. Mettre à jour le contexte partagé global pour les requêtes futures
    orchestrator.updateSharedContext('lastQueryRecipient', recipient);
    orchestrator.updateSharedContext('lastQueryTimestamp', Date.now());

    return NextResponse.json({
      success: true,
      routedTo: recipient,
      query: query,
      response: responseText,
      metadata: extraData,
      federationContext: orchestrator.getSharedContext(),
      agentsStatus: orchestrator.getAgents()
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erreur lors du routage fédéré de la requête.' }, { status: 500 });
  }
}
