import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import * as z from 'zod';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey);

const oneClickSchema = z.object({
  productId: z.string().uuid({ message: "ID du produit invalide." }),
  quantity: z.number().int().positive().default(1),
  size: z.string().optional(),
  color: z.string().optional(),
  provider: z.enum(['stripe', 'wave', 'orange_money', 'mtn_money']).default('stripe'),
});

export async function POST(req: Request) {
  try {
    // 1. Authentification de l'utilisateur
    const authHeader = req.headers.get('Authorization');
    let user: any = null;

    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (!error && data?.user) {
        user = data.user;
      }
    }

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non authentifié ou session expirée.' }, { status: 401 });
    }

    // 2. Validation du corps de la requête
    const body = await req.json();
    const validation = oneClickSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ 
        error: 'Données de requête invalides.', 
        details: validation.error.format() 
      }, { status: 400 });
    }

    const { productId, quantity, size, color, provider } = validation.data;

    // 3. Récupération ou auto-génération de l'adresse par défaut (is_primary = true)
    let { data: address, error: addressError } = await supabaseAdmin
      .from('user_addresses')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_primary', true)
      .maybeSingle();

    if (addressError) {
      console.error("Erreur lors de la récupération de l'adresse:", addressError);
    }

    if (!address) {
      // Auto-création d'une adresse de test si absente pour le bon fonctionnement de la démo
      const { data: newAddress, error: createAddressError } = await supabaseAdmin
        .from('user_addresses')
        .insert({
          user_id: user.id,
          full_name: user.user_metadata?.first_name ? `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}`.trim() : (user.email?.split('@')[0] || 'Client Novakorax'),
          phone: user.phone || '+221 77 123 45 67',
          street: 'Avenue Cheikh Anta Diop, Fann',
          city: 'Dakar',
          postal_code: '12500',
          country: 'Sénégal',
          is_primary: true
        })
        .select('*')
        .single();

      if (createAddressError) {
        console.error("Impossible de créer l'adresse par défaut:", createAddressError);
        return NextResponse.json({ error: "Adresse de livraison manquante et impossible à créer automatiquement." }, { status: 400 });
      }
      address = newAddress;
    }

    // 4. Récupération ou auto-génération de la méthode de paiement par défaut
    let { data: paymentMethod, error: pmError } = await supabaseAdmin
      .from('user_payment_methods')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_default', true)
      .maybeSingle();

    if (pmError) {
      console.error("Erreur lors de la récupération du mode de paiement:", pmError);
    }

    if (!paymentMethod) {
      // Auto-création d'une méthode de paiement par défaut pour la démo
      const { data: newPm, error: createPmError } = await supabaseAdmin
        .from('user_payment_methods')
        .insert({
          user_id: user.id,
          provider: provider,
          card_brand: provider === 'stripe' ? 'Visa' : null,
          card_last4: provider === 'stripe' ? '4242' : null,
          phone_number: provider !== 'stripe' ? address.phone : null,
          is_default: true
        })
        .select('*')
        .single();

      if (createPmError) {
        console.error("Impossible de créer le moyen de paiement par défaut:", createPmError);
        return NextResponse.json({ error: "Moyen de paiement manquant et impossible à configurer automatiquement." }, { status: 400 });
      }
      paymentMethod = newPm;
    }

    // 5. Récupération sécurisée du produit
    const { data: product, error: productError } = await supabaseAdmin
      .from('products')
      .select('*')
      .eq('id', productId)
      .single();

    if (productError || !product) {
      return NextResponse.json({ error: 'Produit introuvable.' }, { status: 404 });
    }

    if (product.status !== 'published') {
      return NextResponse.json({ error: 'Ce produit n’est plus disponible à la vente.' }, { status: 400 });
    }

    // 6. Réservation de stock atomique (Verrouillage pessimiste)
    const { data: reserveResult, error: reserveError } = await supabaseAdmin.rpc('reserve_stock_atomic', {
      p_product_id: productId,
      p_quantity: quantity,
      p_user_id: user.id
    });

    if (reserveError) {
      console.error("Erreur RPC reserve_stock_atomic:", reserveError);
      return NextResponse.json({ error: "Erreur technique de réservation de stock." }, { status: 500 });
    }

    const reservation = Array.isArray(reserveResult) ? reserveResult[0] : reserveResult;
    if (!reservation?.success) {
      return NextResponse.json({ error: reservation?.message || "Stock insuffisant." }, { status: 400 });
    }

    const reservationId = reservation.reservation_id;

    // 7. Calcul du montant et du don FHT solidaire (2%)
    const subtotal = Number(product.price) * quantity;
    // Rétrocession de 2% à la Fondation FHT
    const donationAmount = Math.ceil(subtotal * 0.02);
    const totalAmount = subtotal + donationAmount;

    const orderNumber = `CMD-1CLICK-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentIntentId = `pi_1click_${Math.random().toString(36).substring(2, 15)}`;

    // 8. Insertion de la commande (Orders)
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: user.id,
        payment_intent_id: paymentIntentId,
        provider: paymentMethod.provider,
        total_amount: totalAmount,
        donation_amount: donationAmount,
        status: 'Payé'
      })
      .select('*')
      .single();

    if (orderError || !order) {
      console.error("Erreur lors de la création de la commande:", orderError);
      // Annuler la réservation de stock en remettant le stock
      await supabaseAdmin.from('products').update({ stock: product.stock }).eq('id', productId);
      await supabaseAdmin.from('stock_reservations').update({ status: 'cancelled' }).eq('id', reservationId);
      return NextResponse.json({ error: "Erreur lors de la validation de la commande." }, { status: 500 });
    }

    // 9. Insertion de l'article de commande (Order Items)
    const { error: itemError } = await supabaseAdmin
      .from('order_items')
      .insert({
        order_id: order.id,
        product_id: productId,
        quantity: quantity,
        price: product.price,
        size: size || null,
        color: color || null
      });

    if (itemError) {
      console.error("Erreur lors de la création de l'item de commande:", itemError);
    }

    // Valider la réservation de stock
    await supabaseAdmin
      .from('stock_reservations')
      .update({ status: 'completed' })
      .eq('id', reservationId);

    // 10. Enregistrement direct de la livraison (Deliveries)
    const formattedAddress = `${address.street}, ${address.city}, ${address.country}`;
    const { error: deliveryError } = await supabaseAdmin
      .from('deliveries')
      .insert({
        shop_id: product.shop_id,
        order_number: orderNumber,
        customer_name: address.full_name,
        customer_phone: address.phone || user.phone || '+221 77 123 45 67',
        delivery_address: formattedAddress,
        status: 'pending',
        foundation_micro_donation: true,
        donation_amount: donationAmount,
        destination_gps_lat: 14.6937, // Position GPS par défaut à Dakar (Fann)
        destination_gps_lng: -17.4479,
        blockchain_hash: `0x1c${Math.random().toString(16).substring(2, 10)}fht`
      });

    if (deliveryError) {
      console.error("Erreur lors de la création de la livraison:", deliveryError);
    }

    // 11. Log de sécurité (Audit Log)
    await supabaseAdmin.from('audit_logs').insert({
      user_id: user.id,
      action: "Achat 1-Clic Express Exécuté",
      ip_address: req.headers.get('x-forwarded-for') || '127.0.0.1',
      details: {
        order_id: order.id,
        product_id: productId,
        total_amount: totalAmount,
        donation_amount: donationAmount,
        provider: paymentMethod.provider
      }
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: orderNumber,
      totalAmount: totalAmount,
      donationAmount: donationAmount,
      deliveryAddress: formattedAddress,
    });

  } catch (err: any) {
    console.error("Erreur générale Achat 1-Clic:", err);
    return NextResponse.json({ error: err.message || "Une erreur serveur interne est survenue." }, { status: 500 });
  }
}
