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
 * Calcule dynamiquement le Korax Score et le Karma Solidaire d'un utilisateur
 * selon la formule d'ajustement complet :
 * +15 par commande, -50 par litige, +5 par avis client de 4-5 étoiles, +1 par 1000 FCFA de don.
 */
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return corsResponse({ ok: true });

  try {
    const payload = await req.json().catch(() => ({}));
    const { userId, ordersCount, disputesCount, positiveReviewsCount, additionalDonation } = payload;
    
    if (!userId) return corsResponse({ error: 'ID utilisateur requis' }, 400);

    // 1. Récupérer le profil actuel de l'utilisateur
    const { data: profile, error: pError } = await supabase
      .from('profiles')
      .select('orders_count, disputes_count, positive_reviews_count, total_donations_amount, karma_solidaire, korax_score')
      .eq('id', userId)
      .single();

    if (pError && pError.code !== 'PGRST116') {
      throw pError;
    }

    // Statistiques actuelles (avec valeurs par défaut si profil inexistant ou colonnes vides)
    let currentOrders = Number(profile?.orders_count ?? 0);
    let currentDisputes = Number(profile?.disputes_count ?? 0);
    let currentPositiveReviews = Number(profile?.positive_reviews_count ?? 0);
    let currentTotalDonations = Number(profile?.total_donations_amount ?? 0);

    // Mettre à jour avec les paramètres fournis dans l'appel de la fonction (le cas échéant)
    if (ordersCount !== undefined) currentOrders = Number(ordersCount);
    if (disputesCount !== undefined) currentDisputes = Number(disputesCount);
    if (positiveReviewsCount !== undefined) currentPositiveReviews = Number(positiveReviewsCount);
    if (additionalDonation !== undefined) currentTotalDonations += Number(additionalDonation);

    // 2. Calculer la somme des dons récents dans le buffer de dons FHT
    const { data: bufferDonations, error: dError } = await supabase
      .from('fht_donations_buffer')
      .select('amount')
      .eq('user_id', userId);

    if (dError) throw dError;
    const bufferDonationsSum = bufferDonations.reduce((acc, curr) => acc + Number(curr.amount), 0);

    // Montant total unifié des dons (dons scellés/historisés + dons en attente dans le buffer)
    const totalDonationsAmount = currentTotalDonations + bufferDonationsSum;

    // 3. Application de la formule d'ajustement complet
    // Base de départ : 500 points (Score neutre)
    const baseScore = 500;
    const ordersBonus = currentOrders * 15;
    const disputesMalus = currentDisputes * -50;
    const reviewsBonus = currentPositiveReviews * 5;
    const donationBonus = Math.floor(totalDonationsAmount / 1000) * 1; // +1 par 1000 FCFA

    // Calcul du score global de réputation (borné entre 0 et 1000)
    const newKoraxScore = Math.min(1000, Math.max(0, baseScore + ordersBonus + disputesMalus + reviewsBonus + donationBonus));

    // Calcul du Karma Solidaire : volume de dons FHT (+1 point par 1000 FCFA de don)
    const newKarmaPoints = Math.floor(totalDonationsAmount / 1000);

    // 4. Mettre à jour la base de données
    const updateData: any = {
      karma_solidaire: newKarmaPoints,
      korax_score: newKoraxScore,
      orders_count: currentOrders,
      disputes_count: currentDisputes,
      positive_reviews_count: currentPositiveReviews,
      total_donations_amount: totalDonationsAmount
    };

    const { error: updateError } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', userId);

    if (updateError) throw updateError;

    return corsResponse({
      success: true,
      userId,
      stats: {
        ordersCount: currentOrders,
        disputesCount: currentDisputes,
        positiveReviewsCount: currentPositiveReviews,
        totalDonationsAmount,
      },
      calculation: {
        baseScore,
        ordersBonus,
        disputesMalus,
        reviewsBonus,
        donationBonus
      },
      newKoraxScore,
      newKarmaPoints
    });
  } catch (err: any) {
    return corsResponse({ error: err.message, success: false }, 500);
  }
});
