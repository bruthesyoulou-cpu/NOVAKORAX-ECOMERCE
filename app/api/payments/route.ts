import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-url.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * 🔒 ENDPOINT DE GESTION DES MOYENS DE PAIEMENT - NORMES PCI-DSS
 * Empêche toute fuite de données bancaires en clair.
 */

// GET : Récupérer les moyens de paiement de l'utilisateur
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, error: 'Identifiant requis.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('user_payment_methods')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;

    // Masquage supplémentaire de sécurité PCI-DSS
    const secureData = data?.map(m => ({
      ...m,
      card_last4: m.card_last4 ? `•••• •••• •••• ${m.card_last4}` : null
    }));

    return NextResponse.json({ success: true, paymentMethods: secureData || [] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST : Ajouter un moyen de paiement
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, type, cardNumber, gateway, phoneNumber } = body;

    if (!userId || !type || !gateway) {
      return NextResponse.json({ success: false, error: 'Paramètres requis manquants.' }, { status: 400 });
    }

    // Sécurisation stricte : Ne jamais stocker le numéro de carte complet en clair.
    // Stocker uniquement les 4 derniers chiffres.
    const lastFour = cardNumber ? cardNumber.slice(-4) : '0000';

    const { data, error } = await supabase
      .from('user_payment_methods')
      .insert({
        user_id: userId,
        provider: gateway,
        card_brand: type,
        card_last4: lastFour,
        phone_number: phoneNumber || null,
        is_default: false
      })
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, paymentMethod: data?.[0] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE : Suspendre ou supprimer un moyen de paiement
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID requis.' }, { status: 400 });
    }

    const { error } = await supabase
      .from('user_payment_methods')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Moyen de paiement supprimé avec succès.' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
