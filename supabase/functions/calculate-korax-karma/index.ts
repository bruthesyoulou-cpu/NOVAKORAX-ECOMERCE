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
 * 🪐 Edge Function: calculate-korax-karma
 * Calcule dynamiquement le Korax Score et le Karma Solidaire d'un utilisateur.
 */
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return corsResponse({ ok: true });

  try {
    const { userId } = await req.json();
    if (!userId) return corsResponse({ error: 'ID utilisateur requis' }, 400);

    const { data: donations, error: dError } = await supabase
      .from('fht_donations_buffer')
      .select('amount')
      .eq('user_id', userId);

    if (dError) throw dError;
    const karmaSum = donations.reduce((acc, curr) => acc + Number(curr.amount), 0);

    const baseScore = 500;
    const donationBonus = Math.min(300, Math.floor(karmaSum / 1000) * 10);
    const newKoraxScore = Math.min(1000, Math.max(0, baseScore + donationBonus));

    const { error: pError } = await supabase
      .from('profiles')
      .update({
        karma_solidaire: Math.floor(karmaSum),
        korax_score: newKoraxScore
      })
      .eq('id', userId);

    if (pError) throw pError;

    return corsResponse({
      userId,
      newKoraxScore,
      newKarmaPoints: Math.floor(karmaSum)
    });
  } catch (err: any) {
    return corsResponse({ error: err.message }, 500);
  }
});
