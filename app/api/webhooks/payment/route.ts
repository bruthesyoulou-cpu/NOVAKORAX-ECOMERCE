import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Connexion d'administration Supabase pour outrepasser RLS dans la gestion asynchrone des webhooks
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey);

// Secrets de Webhooks configurés en variables d'environnement
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_mock_stripe_secret';
const WAVE_WEBHOOK_SECRET = process.env.WAVE_WEBHOOK_SECRET || 'wave_mock_webhook_secret';
const MOMO_WEBHOOK_TOKEN = process.env.MOMO_WEBHOOK_TOKEN || 'momo_mock_webhook_token';

/**
 * 🔒 VERIFICATION DE SIGNATURE STRIPE (HMAC-SHA256)
 * Évite le spoofing de requêtes de paiement.
 */
function verifyStripeSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  try {
    const parts = signatureHeader.split(',');
    const tPart = parts.find(p => p.startsWith('t='));
    const v1Part = parts.find(p => p.startsWith('v1='));

    if (!tPart || !v1Part) return false;

    const t = tPart.split('=')[1];
    const v1 = v1Part.split('=')[1];

    // Protection contre les Replay Attacks (limite de 5 minutes)
    const timestamp = parseInt(t, 10);
    const now = Math.floor(Date.now() / 1000);
    if (Math.abs(now - timestamp) > 300) {
      console.error("[Webhook Stripe] Signature rejetée : timestamp expiré (Replay Attack potentiel).");
      return false;
    }

    const signedPayload = `${t}.${rawBody}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(signedPayload)
      .digest('hex');

    // Comparaison à temps constant contre les attaques temporelles (Timing Attacks)
    return crypto.timingSafeEqual(
      Buffer.from(v1, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  } catch (err) {
    console.error("[Webhook Stripe] Échec de la vérification de la signature:", err);
    return false;
  }
}

/**
 * 🔒 VERIFICATION DE SIGNATURE WAVE (HMAC-SHA256)
 */
function verifyWaveSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signatureHeader, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  } catch (err) {
    console.error("[Webhook Wave] Échec de la vérification de la signature:", err);
    return false;
  }
}

/**
 * 🔒 API DE WEBHOOK DE PAIEMENT SÉCURISÉE (Idempotence & Validation)
 */
export async function POST(req: Request) {
  try {
    // 1. Lire le corps brut (raw body) pour la vérification cryptographique
    const rawBody = await req.text();
    const url = new URL(req.url);
    const provider = url.searchParams.get('provider') || 'stripe';

    // 2. Vérifier la signature en fonction du fournisseur
    let isSignatureValid = false;

    if (provider === 'stripe') {
      const signatureHeader = req.headers.get('Stripe-Signature');
      if (!signatureHeader) {
        return NextResponse.json({ error: 'Signature Stripe manquante.' }, { status: 400 });
      }
      isSignatureValid = verifyStripeSignature(rawBody, signatureHeader, STRIPE_WEBHOOK_SECRET);
    } else if (provider === 'wave') {
      const signatureHeader = req.headers.get('Wave-Signature');
      if (!signatureHeader) {
        return NextResponse.json({ error: 'Signature Wave manquante.' }, { status: 400 });
      }
      isSignatureValid = verifyWaveSignature(rawBody, signatureHeader, WAVE_WEBHOOK_SECRET);
    } else if (provider === 'orange_money' || provider === 'mtn_money') {
      // Pour Mobile Money, validation par token secret partagé ou signature HMAC dans l'en-tête Authorization
      const authHeader = req.headers.get('Authorization') || req.headers.get('X-MoMo-Token');
      if (!authHeader) {
        return NextResponse.json({ error: 'Jeton de sécurité Mobile Money manquant.' }, { status: 401 });
      }
      
      isSignatureValid = crypto.timingSafeEqual(
        Buffer.from(authHeader),
        Buffer.from(MOMO_WEBHOOK_TOKEN)
      );
    }

    // 3. Rejet immédiat si la signature est invalide
    if (!isSignatureValid) {
      console.warn(`[Webhook Payment] Tentative d'usurpation détectée. Signature invalide pour le fournisseur: ${provider}`);
      return NextResponse.json({ error: 'Signature de webhook invalide ou altérée.' }, { status: 403 });
    }

    // 4. Parser le payload après validation de la signature
    const payload = JSON.parse(rawBody);
    let cartId = '';
    let paymentIntentId = '';
    let donationAmount = 0;
    let projectId: string | null = null;

    if (provider === 'stripe') {
      const eventType = payload.type;
      
      // Nous ne traitons que la réussite de paiement
      if (eventType !== 'payment_intent.succeeded') {
        return NextResponse.json({ received: true, message: `Événement Stripe ignoré: ${eventType}` });
      }

      const paymentIntent = payload.data.object;
      cartId = paymentIntent.metadata.cart_id;
      paymentIntentId = paymentIntent.id;
      donationAmount = Number(paymentIntent.metadata.donation_amount || 0);
      projectId = paymentIntent.metadata.project_id || null;
    } else if (provider === 'wave') {
      const eventType = payload.type;

      if (eventType !== 'checkout.session.completed') {
        return NextResponse.json({ received: true, message: `Événement Wave ignoré: ${eventType}` });
      }

      const waveSession = payload.data;
      cartId = waveSession.metadata.cart_id || waveSession.client_reference;
      paymentIntentId = waveSession.id;
      donationAmount = Number(waveSession.metadata.donation_amount || 0);
      projectId = waveSession.metadata.project_id || null;
    } else if (provider === 'orange_money' || provider === 'mtn_money') {
      // Mobile Money payload normalisé
      if (payload.status !== 'SUCCESSFUL') {
        return NextResponse.json({ received: true, message: `Paiement Mobile Money non finalisé : ${payload.status}` });
      }

      cartId = payload.external_reference;
      paymentIntentId = payload.transaction_id;
      donationAmount = Number(payload.donation_amount || 0);
      projectId = payload.project_id || null;
    }

    if (!cartId || !paymentIntentId) {
      return NextResponse.json({ error: 'Métadonnées transactionnelles (cart_id, payment_intent_id) manquantes.' }, { status: 400 });
    }

    // 5. TRANSACTIONNALITÉ & IDEMPOTENCE (Appel de la procédure PostgreSQL)
    // Cela résout les problèmes de double débit et finalise le panier de manière atomique (ACID)
    const { data: orderId, error: rpcError } = await supabaseAdmin.rpc('finalize_collaborative_order', {
      p_cart_id: cartId,
      p_payment_intent_id: paymentIntentId,
      p_provider: provider,
      p_donation_amount: donationAmount,
      p_project_id: projectId
    });

    if (rpcError) {
      console.error("[Webhook Payment] Erreur lors de la finalisation dans la db:", rpcError);
      return NextResponse.json({ error: `Erreur interne de base de données: ${rpcError.message}` }, { status: 500 });
    }

    console.info(`[Webhook Payment] Commande finalisée avec succès. ID Commande: ${orderId}, ID Paiement: ${paymentIntentId}`);

    // 6. Réponse de confirmation pour le fournisseur de paiement
    return NextResponse.json({ 
      success: true, 
      orderId,
      message: 'Webhook traité avec succès. Commande finalisée de manière idempotente.'
    }, { status: 200 });

  } catch (error: any) {
    console.error("Erreur critique dans le Webhook de paiement:", error);
    return NextResponse.json({ error: 'Erreur interne du serveur lors du traitement du webhook.' }, { status: 500 });
  }
}
