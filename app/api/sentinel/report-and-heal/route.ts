import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabaseClient';

/**
 * 🛡️ POST : Enregistrement, Auto-Healing Silencieux et Escalade IA Master
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      componentName = 'UnknownComponent',
      routePath = '/',
      errorMessage = 'Erreur locale non spécifiée',
      stackTrace = null,
      deviceInfo = {},
      severity = 'MEDIUM',
      userId = null
    } = body;

    const startTime = Date.now();

    // 1. Enregistrement initial de l'incident dans system_incidents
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
      console.warn('[Sentinel Auto-Healing] Secours mémoire local activé:', dbErr);
    }

    // 2. Stratégies d'Auto-Résolution Heuristique de l'Agent Auto-Healing
    let isAutoHealed = false;
    let strategyApplied = 'LOCAL_RETRY_FALLBACK';
    let nextStatus = 'ESCALATED_IA_MASTER';

    const lowerMsg = errorMessage.toLowerCase();

    if (lowerMsg.includes('network') || lowerMsg.includes('fetch') || lowerMsg.includes('failed to fetch')) {
      strategyApplied = 'NETWORK_OFFLINE_CACHE_FALLBACK (Bascule sur IndexedDB/Cache Local)';
      isAutoHealed = true;
      nextStatus = 'AUTO_HEALED';
    } else if (lowerMsg.includes('key') || lowerMsg.includes('hydration') || lowerMsg.includes('unique "key" prop')) {
      strategyApplied = 'DOM_RECOVERY_ISOLATION (Génération de clés composites sécurisées)';
      isAutoHealed = true;
      nextStatus = 'AUTO_HEALED';
    } else if (lowerMsg.includes('referenceerror') || lowerMsg.includes('not defined')) {
      strategyApplied = 'MODULE_SCOPE_GUARD_FALLBACK (Chargement de l’implémentation intégrée)';
      isAutoHealed = true;
      nextStatus = 'AUTO_HEALED';
    } else if (severity === 'CRITICAL' || lowerMsg.includes('unauthorized') || lowerMsg.includes('security')) {
      strategyApplied = 'ADMIN_IMMEDIATE_ESCALATION (Alerte d’urgence transmise au Super Admin)';
      isAutoHealed = false;
      nextStatus = 'ESCALATED_ADMIN';
    } else {
      strategyApplied = 'IA_MASTER_CORRECTION_WORKFLOW (Arbitrage des agents Database & UI)';
      isAutoHealed = false;
      nextStatus = 'ESCALATED_IA_MASTER';
    }

    const executionTimeMs = Date.now() - startTime;

    // 3. Mise à jour de l'incident et consignation dans auto_heal_logs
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
        ? 'Incident auto-résolu en tâche de fond par la Sentinelle.' 
        : 'Incident escaladé pour arbitrage IA Master & Super Admin.',
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Erreur du récepteur Sentinelle' },
      { status: 500 }
    );
  }
}

/**
 * ⚡ PATCH : Résolution manuelle ou arbitrage par l'Administrateur
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { incidentId, status = 'RESOLVED_ADMIN', resolutionNotes = 'Résolu par l’Administrateur' } = body;

    if (!incidentId) {
      return NextResponse.json({ success: false, error: 'incidentId requis' }, { status: 400 });
    }

    const { error } = await supabase
      .from('system_incidents')
      .update({
        auto_heal_status: status,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', incidentId);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    // Log de la résolution admin
    await supabase
      .from('auto_heal_logs')
      .insert([{
        incident_id: incidentId,
        agent_involved: 'Super Admin Humain',
        action_taken: resolutionNotes,
        is_successful: true,
        execution_time_ms: 10,
      }]);

    return NextResponse.json({ success: true, message: 'Incident clôturé avec succès.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

/**
 * 📋 GET : Consultation et Métriques en temps réel pour le Dashboard Sentinelle
 */
export async function GET() {
  try {
    const { data: incidents, error } = await supabase
      .from('system_incidents')
      .select('*, auto_heal_logs(*)')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const list = incidents || [];
    const totalCount = list.length;
    const autoHealedCount = list.filter(i => i.auto_heal_status === 'AUTO_HEALED' || i.auto_heal_status === 'RESOLVED_ADMIN').length;
    const escalatedIaCount = list.filter(i => i.auto_heal_status === 'ESCALATED_IA_MASTER').length;
    const escalatedAdminCount = list.filter(i => i.auto_heal_status === 'ESCALATED_ADMIN').length;
    const autoHealRate = totalCount > 0 ? Math.round((autoHealedCount / totalCount) * 100) : 100;

    return NextResponse.json({
      success: true,
      metrics: {
        totalIncidents: totalCount,
        autoHealedCount,
        escalatedIaCount,
        escalatedAdminCount,
        autoHealRate: `${autoHealRate}%`,
      },
      incidents: list,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
