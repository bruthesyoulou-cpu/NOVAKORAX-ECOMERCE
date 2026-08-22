import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';
import { applyRateLimit } from '@/middleware/rateLimiter';
import { verifyNfcCertificate } from '@/lib/security/nfcCrypto';

/**
 * 🔒 GET : Vérification Publique & Lecture Seule Strict d'un Titre NFC
 * Protégée contre le scraping (Max 30 req/min) avec validation cryptographique SHA-256.
 */
export async function GET(req: NextRequest) {
  // 1. Application du Rate Limiting Anti-Scraping / Anti-Bot
  const rateLimitResponse = applyRateLimit(req, { maxRequests: 30, windowMs: 60 * 1000 });
  if (rateLimitResponse) return rateLimitResponse;

  const { searchParams } = new URL(req.url);
  const nfcTagUid = searchParams.get('tagUid');
  const serialNumber = searchParams.get('serial');

  if (!nfcTagUid && !serialNumber) {
    return NextResponse.json(
      { success: false, error: "Identifiant NFC (tagUid) ou numéro de série (serial) requis." },
      { status: 400 }
    );
  }

  try {
    let query = supabase.from('item_certificates').select('*');
    if (nfcTagUid) query = query.eq('nfc_tag_uid', nfcTagUid);
    if (serialNumber) query = query.eq('serial_number', serialNumber);

    const { data: cert, error } = await query.limit(1).single();

    if (error || !cert) {
      return NextResponse.json({
        success: false,
        isAuthentic: false,
        message: "Aucun certificat de propriété authentifié ne correspond à cette puce physique.",
      }, { status: 404 });
    }

    // 2. Vérification cryptographique SHA-256 avec sel serveur
    const verification = verifyNfcCertificate(
      cert.serial_number,
      cert.nfc_tag_uid,
      new Date(cert.mint_date).getTime(),
      cert.blockchain_tx_hash
    );

    return NextResponse.json({
      success: true,
      isAuthentic: cert.is_authentic && verification.isAuthentic,
      certificate: {
        serialNumber: cert.serial_number,
        productName: cert.product_name,
        mintDate: cert.mint_date,
        blockchainTxHash: cert.blockchain_tx_hash,
        isListedForResale: cert.is_listed_for_resale,
        resalePrice: cert.resale_price,
        solidaireRoyaltyFHT: `${cert.resale_royalty_percentage}%`,
      },
      cryptographicProof: {
        algorithm: 'HMAC-SHA-256',
        sealStatus: verification.isAuthentic ? 'SEALED_VALID' : 'TAMPERED_INVALID',
      },
    });

  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
