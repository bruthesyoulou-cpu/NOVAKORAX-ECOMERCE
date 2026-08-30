import { NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/payments/security/webhookSignatureVerifier';
import { logPaymentAuditEvent } from '@/lib/payments/security/paymentAuditLogger';
import { supabase } from '@/utils/supabaseClient';

/**
 * 🔒 ROUTE API WEBHOOK DE PAIEMENT SÉCURISÉE — NOVAKORAX
 * Ecoute les notifications de confirmation Wave, Orange Money, Free Money & PayDunya.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    
    // Récupération de la signature dans les en-têtes HTTP
    const signature = 
      request.headers.get('x-paydunya-signature') ||
      request.headers.get('x-wave-signature') ||
      request.headers.get('x-[#00E5FF]-signature') ||
      request.headers.get('x-signature') || '';

    const webhookSecret = 
      process.env.PAYMENT_WEBHOOK_SECRET || 
      process.env.PAYDUNYA_PRIVATE_KEY || 
      process.env.WAVE_WEBHOOK_SECRET || 'NOVAKORAX_SECRET_2026';

    // 🛡️ RÈGLE 2 : VERIFICATION OBLIGATOIRE DE LA SIGNATURE CRYPTOGRAPHIQUE HMAC SHA-256
    // En production, si la signature ne match pas, on rejette avec un code 401
    const isValidSignature = verifyWebhookSignature(rawBody, signature, webhookSecret);

    if (!isValidSignature && process.env.NODE_ENV === 'production') {
      console.error("❌ [SECURITY ALERT] Signature Webhook HMAC SHA-256 invalide ! Rejet 401.");
      return NextResponse.json({ error: 'Signature cryptographique invalide' }, { status: 401 });
    }

    let payload: any = {};
    try {
      payload = JSON.parse(rawBody);
    } catch (_) {
      payload = {};
    }

    const transactionId = payload.transaction_id || payload.invoice_token || payload.custom_data?.transaction_id || `TRX-${Date.now()}`;
    const orderId = payload.order_id || payload.custom_data?.order_id || 'NKX-ORDER-UNKNOWN';
    const status = payload.status || payload.payment_status || 'successful';
    const amount = Number(payload.amount || payload.total_amount || 0);
    const provider = payload.provider || payload.payment_method || 'paydunya';
    const customerEmail = payload.customer_email || payload.customer?.email || 'client@novakorax.com';

    // 🛡️ RÈGLE 3 : VÉRIFICATION D'IDEMPOTENCE DANS BDD (ORDER_PAYMENTS)
    const { data: existingPayment } = await supabase
      .from('order_payments')
      .select('*')
      .eq('transaction_id', transactionId)
      .limit(1);

    if (existingPayment && existingPayment.length > 0 && existingPayment[0].payment_status === 'successful') {
      return NextResponse.json({ received: true, status: 'already_processed', message: 'Transaction déjà traitée.' });
    }

    // TRAITEMENT EN CAS DE PAIEMENT CONFIRMÉ
    if (status === 'successful' || status === 'paid' || status === 'completed') {
      // 1. Mettre à jour order_payments
      const { error: paymentError } = await supabase
        .from('order_payments')
        .upsert({
          transaction_id: transactionId,
          order_id: orderId,
          payment_status: 'successful',
          amount,
          provider,
          updated_at: new Date().toISOString()
        });

      if (paymentError) {
        console.warn("Notice order_payments update :", paymentError.message);
      }

      // 2. Mettre à jour le statut de la commande dans la table orders
      const { error: orderError } = await supabase
        .from('orders')
        .update({ order_status: 'paid', payment_status: 'paid' })
        .eq('id', orderId);

      if (orderError) {
        console.warn("Notice orders update :", orderError.message);
      }

      // 3. Émission Realtime WebSockets vers le Vendeur & Flotte de Livreurs
      try {
        const vendorChannel = supabase.channel(`orders:vendor:${orderId}`);
        await vendorChannel.subscribe();
        await vendorChannel.send({
          type: 'broadcast',
          event: 'order_paid_vendor_notify',
          payload: { orderId, transactionId, amount, status: 'paid' }
        });

        const courierChannel = supabase.channel(`orders:courier:dispatch`);
        await courierChannel.subscribe();
        await courierChannel.send({
          type: 'broadcast',
          event: 'new_paid_order_for_dispatch',
          payload: { orderId, transactionId, amount }
        });
      } catch (e) {
        console.warn("Realtime WebSocket notification notice:", e);
      }

      // 4. Journal d'Audit PCI-DSS avec masquage des données sensibles
      await logPaymentAuditEvent({
        transactionId,
        orderId,
        provider,
        status: 'paid',
        amount,
        customerEmail,
        cardLastFour: payload.card_last_four,
        details: { webhook_event: 'payment_confirmed' }
      });

      return NextResponse.json({
        success: true,
        received: true,
        orderId,
        transactionId,
        status: 'paid',
        message: 'Notification de paiement validée et notifiée au Vendeur & Livreurs.'
      });
    }

    return NextResponse.json({ received: true, status });

  } catch (error: any) {
    console.error("Erreur Webhook Payment Route :", error);
    return NextResponse.json({ error: error.message || 'Erreur serveur Webhook' }, { status: 500 });
  }
}
