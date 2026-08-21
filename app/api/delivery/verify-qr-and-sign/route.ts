import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Utilisation du service_role pour outrepasser les verrous RLS lors de l'ecriture asynchrone des preuves
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey);
const DELIVERY_QR_SECRET = process.env.DELIVERY_QR_SECRET || 'novakorax_delivery_secret_key_2026';

// Formule de Haversine pour le calcul de distance geodésique
function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Rayon de la Terre en mètres
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // distance en mètres
}

/**
 * 🔒 ROUTE DE VERIFICATION DU QR CODE & SOUMISSION DE SIGNATURE (PREUVE LEGALE)
 * 1. Parse et decrypte le QR code scanné.
 * 2. Verifie la signature HMAC-SHA256 (Anti-Spoofing).
 * 3. Verifie l'expiration du jeton (Anti-Replay / Validite 5 min).
 * 4. Enregistre atomiquement le trace de signature, l'IP, l'horodatage et la geolocalisation GPS.
 * 5. Met a jour la livraison et la commande liee.
 * 6. Declenche une notification realtime pour le client et le Super Hub Admin.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { deliveryId, qrData, gps, signatureSvg } = body;

    if (!deliveryId || !qrData || !signatureSvg || !gps) {
      return NextResponse.json({ error: "Tous les parametres requis (deliveryId, qrData, signatureSvg, gps) sont obligatoires." }, { status: 400 });
    }

    // 1. Decoupage du QR Data (orderId:clientId:timestamp:signature)
    const qrParts = qrData.split(':');
    if (qrParts.length !== 4) {
      return NextResponse.json({ error: "Format de QR Code invalide ou malforme." }, { status: 400 });
    }

    const [orderId, clientId, timestampStr, clientSignature] = qrParts;
    const timestamp = parseInt(timestampStr, 10);

    // 2. Verification de l'expiration du QR Code (Validite : 5 minutes = 300 secondes)
    const nowInSeconds = Math.floor(Date.now() / 1000);
    const diffSeconds = Math.abs(nowInSeconds - timestamp);

    if (diffSeconds > 300) {
      return NextResponse.json({ error: "🚨 Le QR Code a expire (validite de 5 minutes depassee). Veuillez en generer un nouveau sur votre application." }, { status: 400 });
    }

    // 3. Recalcul de la signature HMAC-SHA256 pour verification
    const payload = `${orderId}:${clientId}:${timestamp}`;
    const expectedSignature = crypto
      .createHmac('sha256', DELIVERY_QR_SECRET)
      .update(payload)
      .digest('hex');

    // Comparaison a temps constant pour neutraliser les Timing Attacks
    const clientSigBuffer = Buffer.from(clientSignature, 'hex');
    const expectedSigBuffer = Buffer.from(expectedSignature, 'hex');

    if (clientSigBuffer.length !== expectedSigBuffer.length || !crypto.timingSafeEqual(clientSigBuffer, expectedSigBuffer)) {
      return NextResponse.json({ error: "🚨 Signature de securite du QR Code invalide. Tentative de fraude suspectee." }, { status: 403 });
    }

    // 4. Extraction de l'IP de capture
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';

    // 5. Verification de l'existence de la livraison
    const { data: delivery, error: fetchError } = await supabaseAdmin
      .from('deliveries')
      .select('*')
      .eq('id', deliveryId)
      .single();

    if (fetchError || !delivery) {
      return NextResponse.json({ error: "Livraison introuvable en base." }, { status: 404 });
    }

    // 5b. Validation de la distance (doit être < 100 mètres de la destination)
    if (delivery.destination_gps_lat && delivery.destination_gps_lng) {
      const distance = getDistanceInMeters(
        gps.latitude,
        gps.longitude,
        Number(delivery.destination_gps_lat),
        Number(delivery.destination_gps_lng)
      );

      if (distance > 100) {
        return NextResponse.json({ 
          error: `🚨 Validation refusée : Sécurisation Anti-Fraude active. Vous devez être dans un rayon de 100 mètres autour de la destination (${Math.round(distance)} mètres mesurés).` 
        }, { status: 400 });
      }
    }

    // 6. Mise a jour atomique de la livraison (status, signature, GPS, IP, Horodatage)
    const { error: updateError } = await supabaseAdmin
      .from('deliveries')
      .update({
        status: 'delivered',
        signature_url: 'file://local_signature_scelled', // URL symbolique scellee
        signature_svg: signatureSvg,
        signature_gps_lat: gps.latitude,
        signature_gps_lng: gps.longitude,
        signature_ip: ip,
        signature_timestamp: new Date().toISOString()
      })
      .eq('id', deliveryId);

    if (updateError) {
      return NextResponse.json({ error: `Erreur d'enregistrement de la preuve : ${updateError.message}` }, { status: 500 });
    }

    // 7. Mise a jour optionnelle de la commande liee (si table orders existante)
    // Nous pouvons faire un update sur la table orders correspondante
    if (orderId) {
      await supabaseAdmin
        .from('orders')
        .update({ status: 'Livrée' }) // statut standard
        .eq('id', orderId);
    }

    // 8. DOUBLE NOTIFICATION TEMPS RÉEL (Broadcast realtime Supabase)
    const deliveryChannel = supabaseAdmin.channel('novakorax_delivery');
    
    // Notification vers le Super Hub Admin (Module 22)
    await deliveryChannel.send({
      type: 'broadcast',
      event: 'delivery:completed',
      payload: {
        deliveryId,
        orderId,
        customerName: delivery.customer_name,
        timestamp: new Date().toISOString(),
        gps: gps
      }
    });

    // Insertion d'un audit log de validation
    await supabaseAdmin.from('audit_logs').insert({
      user_id: delivery.courier_id || null,
      action: `Validation de livraison legale pour la commande ${delivery.order_number}`,
      category: 'Sécurité',
      status: 'Succès',
      details: {
        delivery_id: deliveryId,
        gps_lat: gps.latitude,
        gps_lng: gps.longitude,
        ip_address: ip
      }
    });

    return NextResponse.json({
      success: true,
      message: "Preuve de livraison legale enregistree et colis marque comme livre.",
      details: {
        orderId,
        gps,
        ip,
        timestamp: new Date().toISOString()
      }
    });

  } catch (err: any) {
    console.error("Erreur validation livraison :", err);
    return NextResponse.json({ error: "Erreur interne de traitement de la preuve." }, { status: 500 });
  }
}
