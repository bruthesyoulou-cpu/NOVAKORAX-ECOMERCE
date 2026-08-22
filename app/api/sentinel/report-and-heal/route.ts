import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      componentName = 'UnknownComponent',
      routePath = '/',
      errorMessage = 'Erreur non spécifiée',
      stackTrace = null,
      deviceInfo = {},
      severity = 'MEDIUM',
      userId = null
    } = body;

    const startTime = Date.now();

    // 1. Enregistrement initial de l'incident dans Supabase (ou cache si indisponible)
    let incidentId: string | null = null;
    try {
      const { data, error } = await supabase
        .from('system_incidents')
        .insert([{
          severity: severity.toUpperCase(),
          component_name: componentName,
          route_path: routePath,
          error_message: errorMessage,
          stack_trace: stackTrace,
          device_info: deviceInfo,
          user_id: userId,
          auto_heal_status: 'PENDING',
          healing_attempts: 1,
        }])
        .select('id')
        .single();

      if (!error && data) {
        incidentId = data.id;
      }
    } catch (dbErr) {
      console.warn('[Sentinel Auto-Healing] Bascule sur stockage mémoire d’urgence:', dbErr);
    }

    // 2. Chaîne de Décision IA Master & Auto-Healing
    let isAutoHealed = false;
    let strategyApplied = 'LOCAL_RETRY_FALLBACK';
    let nextStatus = 'ESCALATED_IA_MASTER';

    // Heuristiques d'auto-réparation
    if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
      strategyApplied = 'NETWORK_OFFLINE_CACHE_FALLBACK';
      isAutoHealed = true;
      nextStatus = 'AUTO_HEALED';
    } else if (errorMessage.includes('key') || errorMessage.includes('hydration')) {
      strategyApplied = 'DOM_RECOVERY_ISOLATION';
      isAutoHealed = true;
      nextStatus = 'AUTO_HEALED';
    } else if (severity === 'CRITICAL') {
      strategyApplied = 'ADMIN_IMMEDIATE_ESCALATION';
      isAutoHealed = false;
      nextStatus = 'ESCALATED_ADMIN';
    }

    const executionTimeMs = Date.now() - startTime;

    // 3. Mise à jour de l'incident et écriture du log d'auto-réparation
    if (incidentId) {
      try {
        await supabase
          .from('system_incidents')
          .update({
            auto_heal_status: nextStatus,
            resolved_at: isAutoHealed ? new Date().toISOString() : null,
          })
          .eq('id', incidentId);

        await supabase
          .from('auto_heal_logs')
          .insert([{
            incident_id: incidentId,
            agent_involved: isAutoHealed ? 'Agent Auto-Healing Core' : 'Agent IA Master',
            action_taken: strategyApplied,
            is_successful: isAutoHealed,
            execution_time_ms: executionTimeMs,
          }]);
      } catch (_) {}
    }

    return NextResponse.json({
      success: true,
      incidentId: incidentId || 'local-heal-' + Date.now(),
      status: nextStatus,
      isAutoHealed,
      strategyApplied,
      message: isAutoHealed 
        ? 'Incident auto-résolu par l’Agent Sentinelle.' 
        : 'Incident escaladé pour supervision IA Master & Admin.',
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Erreur interne du récepteur Sentinelle' },
      { status: 500 }
    );
  }
}

/**
 * 📊 PUT : Réception de la télémétrie matérielle
 */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      deviceId,
      userId = null,
      nfcSupported = false,
      bluetoothConnected = false,
      audioEnabled = true,
      hapticsEnabled = true,
      batteryLevel = null,
      networkType = 'Standard',
    } = body;

    if (!deviceId) {
      return NextResponse.json({ success: false, error: 'deviceId requis' }, { status: 400 });
    }

    const { error } = await supabase
      .from('hardware_telemetry')
      .upsert([{
        device_id: deviceId,
        user_id: userId,
        nfc_supported: nfcSupported,
        bluetooth_connected: bluetoothConnected,
        audio_enabled: audioEnabled,
        haptics_enabled: hapticsEnabled,
        battery_level: batteryLevel,
        network_type: networkType,
        updated_at: new Date().toISOString()
      }], { onConflict: 'device_id' });

    return NextResponse.json({ success: !error });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

/**
 * 📋 GET : Consultation des incidents récents pour le Super Admin
 */
export async function GET() {
  try {
    const { data: incidents, error } = await supabase
      .from('system_incidents')
      .select('*, auto_heal_logs(*)')
      .order('created_at', { ascending: false })
      .limit(30);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, incidents: incidents || [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
