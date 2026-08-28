import { NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, fullName, cniUrl, permitUrl, insuranceUrl, vehicleType, vehiclePlate, deliveryZone } = body;

    if (!userId || !fullName) {
      return NextResponse.json({ error: 'userId and fullName are required' }, { status: 400 });
    }

    // 1. Simuler l'analyse OCR et de vivacité par Smile ID
    const documentNumber = `CI-${Math.floor(100000000 + Math.random() * 900000000)}`;
    const randomKycScore = parseFloat((92 + Math.random() * 7.9).toFixed(2));
    const randomLivenessScore = parseFloat((95 + Math.random() * 4.9).toFixed(2));

    const ocrData = {
      extracted_name: fullName.toUpperCase(),
      document_number: documentNumber,
      date_of_birth: '1996-04-18',
      expiration_date: '2033-10-12',
      country: 'CI',
      cni_valid: true,
      permit_valid: !!permitUrl,
      insurance_valid: !!insuranceUrl,
      ai_verdict: 'RECOMMEND_APPROVAL',
      matching_confidence: randomKycScore
    };

    // 2. Mettre à jour ou insérer dans courier_applications
    // On recherche d'abord s'il y a déjà une demande pour cet utilisateur
    const { data: existingApp, error: fetchError } = await supabase
      .from('courier_applications')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    if (fetchError) {
      console.error('Error fetching existing app:', fetchError);
    }

    const payload = {
      user_id: userId,
      full_name: fullName,
      contact_phone: '+225 07 000 1122', // Valeur de démo
      vehicle_type: vehicleType || 'scooter',
      vehicle_plate: vehiclePlate || null,
      delivery_zone: deliveryZone || 'Abidjan Sud',
      kyc_document_id_url: cniUrl,
      kyc_status: 'pending', // Attente validation admin
      status: 'pending',
      kyc_score: randomKycScore,
      liveness_score: randomLivenessScore,
      liveness_video_url: 'https://dpaeniiphdzxombuqwzp.supabase.co/storage/v1/object/public/kyc/liveness_selfie.mp4',
      document_ocr_data: ocrData,
      device_id: 'DEV-FINGERPRINT-MOCK',
      // Stockage additionnel des pièces dans le JSON OCR
      metadata: {
        permit_url: permitUrl,
        insurance_url: insuranceUrl
      }
    };

    let saveError;
    if (existingApp?.id) {
      const { error } = await supabase
        .from('courier_applications')
        .update(payload)
        .eq('id', existingApp.id);
      saveError = error;
    } else {
      const { error } = await supabase
        .from('courier_applications')
        .insert(payload);
      saveError = error;
    }

    if (saveError) {
      console.error('Supabase write error:', saveError);
      return NextResponse.json({ error: saveError.message }, { status: 500 });
    }

    // 3. Mettre également à jour le statut du livreur dans la table 'couriers' si elle existe
    const { error: courierUpdateError } = await supabase
      .from('couriers')
      .update({ kyc_status: 'pending' })
      .eq('profile_id', userId);

    if (courierUpdateError) {
      console.warn("Could not update couriers table status (might not exist yet):", courierUpdateError.message);
    }

    return NextResponse.json({
      success: true,
      ocrData,
      kycScore: randomKycScore,
      livenessScore: randomLivenessScore
    });

  } catch (error: any) {
    console.error('KYC Analyze API error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
