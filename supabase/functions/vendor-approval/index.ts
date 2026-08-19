import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.8';

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

function corsResponse(body: any, status: number = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
    }
  });
}

/**
 * 🪐 Edge Function: vendor-approval
 * Promeut un utilisateur en vendeur et active sa boutique.
 */
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return corsResponse({ ok: true });

  try {
    const { userId, shopName, vendorTier } = await req.json();
    if (!userId || !shopName) {
      return corsResponse({ error: 'userId et shopName requis' }, 400);
    }

    const targetTier = vendorTier || 'basic';

    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        role: 'vendor',
        vendor_tier: targetTier
      })
      .eq('id', userId);

    if (profileError) throw profileError;

    const { data: existingShop } = await supabase
      .from('shops')
      .select('id')
      .eq('owner_id', userId)
      .single();

    if (!existingShop) {
      const { error: shopError } = await supabase
        .from('shops')
        .insert({
          owner_id: userId,
          name: shopName,
          status: 'active',
          subscription_plan: targetTier === 'premium' ? 'vip' : targetTier === 'pro' ? 'pro' : 'free'
        });
      if (shopError) throw shopError;
    } else {
      const { error: shopError } = await supabase
        .from('shops')
        .update({
          status: 'active',
          subscription_plan: targetTier === 'premium' ? 'vip' : targetTier === 'pro' ? 'pro' : 'free'
        })
        .eq('id', existingShop.id);
      if (shopError) throw shopError;
    }

    return corsResponse({
      success: true,
      userId,
      roleAssigned: 'vendor',
      tier: targetTier
    });
  } catch (err: any) {
    return corsResponse({ error: err.message }, 500);
  }
});
