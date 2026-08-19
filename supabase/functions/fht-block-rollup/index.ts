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
    const { data: bufferDonations, error: bError } = await supabase
      .from('fht_donations_buffer')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(100);

    if (bError) throw bError;
    if (!bufferDonations || bufferDonations.length === 0) {
      return corsResponse({ message: 'Aucun don dans le buffer à sceller.' });
    }

    let hashes = await Promise.all(
      bufferDonations.map(don => sha256(`${don.id}-${don.amount}-${don.user_id}`))
    );

    while (hashes.length > 1) {
      const nextLevel: string[] = [];
      for (let i = 0; i < hashes.length; i += 2) {
        const left = hashes[i];
        const right = hashes[i + 1] || left;
        const combined = await sha256(left + right);
        nextLevel.push(combined);
      }
      hashes = nextLevel;
    }
    const merkleRoot = hashes[0];

    const { data: lastBlock, error: lError } = await supabase
      .from('fht_blockchain_blocks')
      .select('block_hash, block_index')
      .order('block_index', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lError) throw lError;
    const previousHash = lastBlock?.block_hash || '0000000000000000000000000000000000000000000000000000000000000000';
    const nextIndex = lastBlock ? lastBlock.block_index + 1 : 1;

    const timestamp = new Date().toISOString();
    const payload = {
      transactions: bufferDonations.map(don => ({
        id: don.id,
        user_id: don.user_id,
        amount: don.amount,
        order_id: don.order_id
      }))
    };
    const blockHash = await sha256(`${nextIndex}-${previousHash}-${merkleRoot}-${timestamp}-${JSON.stringify(payload)}`);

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
      transactionsScelled: donationIds.length,
      merkleRoot
    });
  } catch (err: any) {
    return corsResponse({ error: err.message }, 500);
  }
});
