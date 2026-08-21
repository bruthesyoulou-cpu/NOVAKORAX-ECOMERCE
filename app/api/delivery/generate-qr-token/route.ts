import { NextResponse } from 'next/server';
import crypto from 'crypto';

const DELIVERY_QR_SECRET = process.env.DELIVERY_QR_SECRET || 'novakorax_delivery_secret_key_2026';

/**
 * 🔒 GÉNÉRATEUR DE JETONS DE LIVRAISON SÉCURISÉS (HMAC-SHA256)
 * Permet au client de generer un jeton ephemere infalsifiable valide 5 minutes.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderId, clientId } = body;

    if (!orderId || !clientId) {
      return NextResponse.json({ error: "orderId et clientId requis." }, { status: 400 });
    }

    // Horodatage actuel en secondes
    const timestamp = Math.floor(Date.now() / 1000);

    // Construction du payload a signer
    const payload = `${orderId}:${clientId}:${timestamp}`;

    // Generation de la signature cryptographique
    const signature = crypto
      .createHmac('sha256', DELIVERY_QR_SECRET)
      .update(payload)
      .digest('hex');

    // Chaine complete compilee pour le QR Code
    const qrString = `${orderId}:${clientId}:${timestamp}:${signature}`;

    return NextResponse.json({
      success: true,
      orderId,
      clientId,
      timestamp,
      signature,
      qrString
    });

  } catch (err: any) {
    console.error("Erreur generation jeton livraison :", err);
    return NextResponse.json({ error: "Erreur interne de generation." }, { status: 500 });
  }
}
