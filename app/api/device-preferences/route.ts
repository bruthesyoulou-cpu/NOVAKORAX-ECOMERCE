import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      userId = null,
      deviceFingerprint,
      systemLanguage = 'fr',
      systemTheme = 'dark',
      audioSoundEnabled = true,
      hapticVibrationEnabled = true,
      notificationPermission = 'default',
      locationPermission = 'default',
      nfcPermission = 'default',
      wakeLockEnabled = false,
    } = body;

    if (!deviceFingerprint) {
      return NextResponse.json({ success: false, error: 'deviceFingerprint requis' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('user_device_preferences')
      .upsert([{
        user_id: userId,
        device_fingerprint: deviceFingerprint,
        system_language: systemLanguage,
        system_theme: systemTheme,
        audio_sound_enabled: audioSoundEnabled,
        haptic_vibration_enabled: hapticVibrationEnabled,
        notification_permission: notificationPermission,
        location_permission: locationPermission,
        nfc_permission: nfcPermission,
        wake_lock_enabled: wakeLockEnabled,
        last_synced_at: new Date().toISOString(),
      }], { onConflict: 'user_id,device_fingerprint' });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const deviceFingerprint = searchParams.get('deviceFingerprint');

    let query = supabase.from('user_device_preferences').select('*');

    if (userId) {
      query = query.eq('user_id', userId);
    } else if (deviceFingerprint) {
      query = query.eq('device_fingerprint', deviceFingerprint);
    }

    const { data, error } = await query.limit(1).single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 404 });
    }

    return NextResponse.json({ success: true, preferences: data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
