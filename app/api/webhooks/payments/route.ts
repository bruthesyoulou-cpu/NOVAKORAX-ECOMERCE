import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';
import crypto from 'crypto';

const WEBHOOK_SECRET = process.env.PAYMENT_WEBHOOK_SECRET || 'test_secret_nkx_2026';

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get('x-payment-signature');
    const bodyText = await req.text();

    if (!signature) {
      return NextResponse.json({ error: 'Missing Signature' }, { status: 401 });
    }

    // Validation HMAC SHA-256 (Pare-feu applicatif)
    const expectedSignature = crypto
      .createHmac('sha256', WEBHOOK_SECRET)
      .update(bodyText)
      .digest('hex');

    if (signature !== expectedSignature) {
      return NextResponse.json({ error: 'Invalid Signature' }, { status: 403 });
    }

    const payload = JSON.parse(bodyText);
    const { order_id, provider_intent_id, status } = payload;

    if (status === 'successful') {
      // Validation souveraine : la RPC passe la commande en 'paid' et le séquestre en 'held'
      const { data, error } = await supabase.rpc('confirm_payment_webhook_sovereign', {
        p_order_id: order_id,
        p_provider_intent_id: provider_intent_id
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      // Le CDC WebSockets côté client, vendeur et coursier s'enclenche automatiquement via Supabase PostgreSQL triggers.
      return NextResponse.json({ success: true, message: 'Payment confirmed and synced across hubs' }, { status: 200 });
    }

    return NextResponse.json({ success: true, message: 'Payment status ignored' }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
