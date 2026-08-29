import { NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, orderAmount = 0, userId = 'usr-current', shopId = null } = body;

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ success: false, message: 'Code promo requis' }, { status: 400 });
    }

    const formattedCode = code.trim().toUpperCase();

    // 1. Invocation de la procédure stockée RPC Supabase
    const { data: rpcRes, error: rpcError } = await supabase.rpc('validate_and_apply_promo_code', {
      p_code: formattedCode,
      p_user_id: userId,
      p_order_amount: Number(orderAmount),
      p_shop_id: shopId
    });

    if (!rpcError && rpcRes && rpcRes.valid) {
      return NextResponse.json({
        success: true,
        code: rpcRes.code,
        discountType: rpcRes.discount_type,
        discountAmount: rpcRes.discount_amount,
        fhtDonationPreserved: rpcRes.fht_donation_preserved,
        message: rpcRes.message || 'Code promo appliqué avec succès !'
      });
    }

    if (!rpcError && rpcRes && !rpcRes.valid) {
      return NextResponse.json({
        success: false,
        message: rpcRes.message || 'Code promo non valide pour cette commande'
      }, { status: 400 });
    }

    // 2. Requête Directe en secours si RPC non disponible
    const { data: promoData } = await supabase
      .from('promo_codes')
      .select('*')
      .eq('code', formattedCode)
      .eq('is_active', true)
      .limit(1);

    if (promoData && promoData.length > 0) {
      const p = promoData[0];
      
      // Vérification montant minimum
      if (orderAmount < p.min_order_amount) {
        return NextResponse.json({
          success: false,
          message: `Montant d'achat minimum requis : ${p.min_order_amount.toLocaleString()} FCFA`
        }, { status: 400 });
      }

      let discount = 0;
      if (p.discount_type === 'percentage') {
        discount = Math.round((orderAmount * p.discount_value) / 100);
        if (p.max_discount_amount && discount > p.max_discount_amount) {
          discount = p.max_discount_amount;
        }
      } else if (p.discount_type === 'fixed_amount') {
        discount = p.discount_value;
      } else if (p.discount_type === 'free_shipping') {
        discount = 3000;
      }

      return NextResponse.json({
        success: true,
        code: p.code,
        discountType: p.discount_type,
        discountAmount: discount,
        message: `Code promo ${p.code} appliqué avec succès !`
      });
    }

    // 3. Fallback dur pour les codes officiels Novakorax
    if (formattedCode === 'NOVAKORAX2026') {
      return NextResponse.json({
        success: true,
        code: 'NOVAKORAX2026',
        discountType: 'fixed_amount',
        discountAmount: 5000,
        message: 'Code Officiel NOVAKORAX2026 appliqué ! (-5 000 FCFA)'
      });
    }

    if (formattedCode === 'FHT15') {
      const discount = Math.round(Number(orderAmount) * 0.15);
      return NextResponse.json({
        success: true,
        code: 'FHT15',
        discountType: 'percentage',
        discountAmount: discount,
        message: 'Code FHT15 appliqué (-15%) !'
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Code promo invalide, expiré ou sous le montant minimum'
    }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Erreur lors de la validation du code promo'
    }, { status: 500 });
  }
}
