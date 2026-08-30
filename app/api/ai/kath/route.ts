import { NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, userScope = 'customer', userProfile = {}, cartContext = [] } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message requis' }, { status: 400 });
    }

    const geminiApiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
    const groqApiKey = process.env.GROQ_API_KEY;

    // 0. Récupération des directives actives diffusées par l'IA Master (Super Admin)
    let masterDirectiveText = "";
    try {
      const { data: latestDirectives } = await supabase
        .from('ai_master_telemetry')
        .select('*')
        .eq('event_type', 'master_directive')
        .eq('resolved', false)
        .order('created_at', { ascending: false })
        .limit(1);

      if (latestDirectives && latestDirectives.length > 0) {
        const dir = latestDirectives[0];
        masterDirectiveText = `\n👑 DIRECTIVE URGENTE DE L'IA MASTER (SUPER ADMIN) : "${dir.recommended_action}". Si pertinent, réoriente discrètement le client vers ces articles ou promos.`;
      }
    } catch (_) {}

    // 1. Définition du prompt système pour KATH (Assistante Souveraine Novakorax)
    const systemPrompt = `Tu es KATH, l'IA assistante officielle et chaleureuse de la plateforme Novakorax.
Tu es une experte en mode Streetwear Africain & International, en e-commerce et en tontines collectives.
Contexte Utilisateur : Prénom: ${userProfile.name || 'Acheteur'}, Rôle: ${userScope}, Karma: ${userProfile.karma || 450} pts.
Panier Actuel (${cartContext.length} articles) : ${cartContext.map((c: any) => c.name).join(', ') || 'Vide'}.${masterDirectiveText}
Directives : Sois concise, élégante, enthousiaste, et utilise quelques termes culturels chaleureux (ex: "Bienvenue sur Novakorax !", "Jambar", "Style d'Exception").
Aide le client avec le catalogue, le panier collaboratif, le don solidaire FHT (2%) et les conseils de style.`;

    // 2. Appel prioritaire à Google Gemini API
    if (geminiApiKey) {
      try {
        const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey.trim()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}` }] }
            ]
          })
        });

        if (geminiRes.ok) {
          const gData = await geminiRes.json();
          const reply = gData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            return NextResponse.json({ success: true, reply, source: 'google-gemini-1.5-flash' });
          }
        }
      } catch (gemErr) {
        console.warn("Notice Google Gemini API (Fallback actif) :", gemErr);
      }
    }

    // 3. Appel secondaire à l'API Groq (Gemma 2 9B / Llama 3)
    if (groqApiKey) {
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${groqApiKey.trim()}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'gemma2-9b-it',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: message }
            ],
            temperature: 0.7,
            max_tokens: 500
          })
        });

        if (response.ok) {
          const data = await response.json();
          const reply = data.choices?.[0]?.message?.content || "Je suis KATH à votre service ! Comment puis-je vous sublimer aujourd'hui ?";
          return NextResponse.json({ success: true, reply, source: 'gemma2-9b' });
        }
      } catch (groqErr) {
        console.warn("Notice Groq API (Fallback local actif) :", groqErr);
      }
    }

    // 3. Fallback intelligent si l'API externe est hors ligne
    let smartReply = "Bonjour ! Je suis KATH, votre assistante mode et conseiller Novakorax. ";
    const lower = message.toLowerCase();

    if (lower.includes('taille') || lower.includes('size')) {
      smartReply += "Nos vêtements Streetwear taillent normalement ! Pour un look Oversize tendance, nous vous recommandons de prendre une taille au-dessus (ex: L pour M).";
    } else if (lower.includes('fht') || lower.includes('don') || lower.includes('fondation')) {
      smartReply += "Chaque achat sur Novakorax reverse 2% à la Fondation Heaven Terrence (FHT) pour soutenir des projets sociaux et éducatifs. En panier partagé collaboratif, ce don est doublé à 4% ! 🤝";
    } else if (lower.includes('livraison') || lower.includes('delai')) {
      smartReply += "Nos livraisons s'effectuent sous 24h en Express (5 000 FCFA) ou 48h en Standard (3 000 FCFA) avec suivi QR Code en direct !";
    } else if (lower.includes('promo') || lower.includes('code')) {
      smartReply += "Vous pouvez utiliser le code promotionnel **NOVAKORAX2026** pour obtenir 5 000 FCFA de réduction immédiate !";
    } else {
      smartReply += `Ravie de vous assister pour votre sélection ! Avez-vous besoin de conseils pour assortir vos pièces ou naviguer dans le Market ?`;
    }

    return NextResponse.json({
      success: true,
      reply: smartReply,
      source: 'kath-local-engine'
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erreur serveur KATH IA' }, { status: 500 });
  }
}
