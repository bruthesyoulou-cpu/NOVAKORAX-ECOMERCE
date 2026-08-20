import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.8';

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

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
 * 🪐 Edge Function: fht-block-rollup
 * Agrège les dons par lots, calcule le Merkle Root et scelle le bloc Blockchain FHT.
 */
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return corsResponse({ ok: true });

  try {
    // 1. Récupérer les dons du buffer
    const { data: bufferDonations, error: bError } = await supabase
      .from('fht_donations_buffer')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(100);

    if (bError) throw bError;
    if (!bufferDonations || bufferDonations.length === 0) {
      return corsResponse({ message: 'Aucun don dans le buffer à sceller.', success: false });
    }

    // 2. Calculer le hash de chaque transaction (feuilles de l'arbre de Merkle)
    // On concatène id, amount, user_id (ou 'anonymous') et project_id (ou 'general') pour l'unicité
    const leafHashes = await Promise.all(
      bufferDonations.map(async (don) => {
        const userId = don.user_id || 'anonymous';
        const projectId = don.project_id || 'general';
        return await sha256(`${don.id}-${don.amount}-${userId}-${projectId}-${don.created_at}`);
      })
    );

    // 3. Calculer la racine de Merkle (Merkle Root) en cascade
    let hashes = [...leafHashes];
    while (hashes.length > 1) {
      const nextLevel: string[] = [];
      for (let i = 0; i < hashes.length; i += 2) {
        const left = hashes[i];
        const right = hashes[i + 1] || left; // Si impair, on double le nœud gauche
        const combined = await sha256(left + right);
        nextLevel.push(combined);
      }
      hashes = nextLevel;
    }
    const merkleRoot = hashes[0] || await sha256('empty-tree');

    // 4. Récupérer le dernier bloc pour lier cryptographiquement la chaîne
    const { data: lastBlock, error: lError } = await supabase
      .from('fht_blockchain_blocks')
      .select('block_hash, block_index')
      .order('block_index', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lError) throw lError;
    const previousHash = lastBlock?.block_hash || '0000000000000000000000000000000000000000000000000000000000000000';
    const nextIndex = lastBlock ? Number(lastBlock.block_index) + 1 : 1;

    const timestamp = new Date().toISOString();
    
    // Contenu structurel du bloc
    const payload = {
      transactions: bufferDonations.map(don => ({
        id: don.id,
        user_id: don.user_id,
        donor_name: don.donor_name || 'Donateur Anonyme',
        amount: Number(don.amount),
        project_id: don.project_id,
        order_id: don.order_id,
        created_at: don.created_at
      })),
      transactions_count: bufferDonations.length,
      merkle_tree_leaves: leafHashes
    };

    // Calcul du hash de bloc liant l'indice, le hash précédent, la racine de Merkle, l'horodatage et le contenu
    const blockHash = await sha256(`${nextIndex}-${previousHash}-${merkleRoot}-${timestamp}-${JSON.stringify(payload)}`);

    // 5. Insérer le nouveau bloc
    const { error: insertError } = await supabase
      .from('fht_blockchain_blocks')
      .insert({
        block_index: nextIndex,
        previous_hash: previousHash,
        merkle_root: merkleRoot,
        block_hash: blockHash,
        payload,
        timestamp
      });

    if (insertError) throw insertError;

    // 6. Purger uniquement les dons qui ont été scellés dans ce bloc
    const donationIds = bufferDonations.map(don => don.id);
    const { error: deleteError } = await supabase
      .from('fht_donations_buffer')
      .delete()
      .in('id', donationIds);

    if (deleteError) throw deleteError;

    return corsResponse({
      success: true,
      blockIndex: nextIndex,
      blockHash,
      transactionsSealed: donationIds.length,
      merkleRoot,
      previousHash
    });
  } catch (err: any) {
    return corsResponse({ error: err.message, success: false }, 500);
  }
});
