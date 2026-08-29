import { supabase } from '@/utils/supabaseClient';

export interface AiMasterDirective {
  id: string;
  directiveType: 'promo_boost' | 'stock_clearance' | 'seasonal_trend' | 'fht_campaign';
  targetCategory?: string;
  promoCode?: string;
  instructionText: string;
  priorityLevel: 'high' | 'medium' | 'normal';
  timestamp: string;
}

/**
 * 👑 BUS DE COMMUNICATION IA MASTER ➔ IA KATH (TEMPS RÉEL WEBSOCKETS)
 * Permet à l'IA Master (Super Admin) de piloter le comportement conversationnel de KATH.
 */
export async function broadcastMasterDirective(directive: Omit<AiMasterDirective, 'id' | 'timestamp'>) {
  const fullDirective: AiMasterDirective = {
    ...directive,
    id: `dir-${Date.now()}`,
    timestamp: new Date().toISOString()
  };

  try {
    // 1. Enregistrement dans la télémétrie Supabase
    await supabase.from('ai_master_telemetry').insert({
      event_type: 'master_directive',
      severity: directive.priorityLevel === 'high' ? 'warning' : 'info',
      payload: fullDirective,
      recommended_action: directive.instructionText,
      resolved: false
    }).catch(() => {});

    // 2. Broadcast WebSockets Realtime vers toutes les instances de l'IA KATH
    const channel = supabase.channel('ai_directives_channel');
    await channel.subscribe();
    await channel.send({
      type: 'broadcast',
      event: 'new_master_directive',
      payload: fullDirective
    });

    return { success: true, directive: fullDirective };
  } catch (err) {
    console.error("Erreur d'émission de la directive IA Master :", err);
    return { success: false, directive: fullDirective };
  }
}
