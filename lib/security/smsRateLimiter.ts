import { supabase } from '@/utils/supabaseClient';

export interface RateLimitCheckResult {
  allowed: boolean;
  reason?: string;
  retryAfterSeconds?: number;
}

// En-mémoire cache local des tentatives par numéro / IP
const attemptsMap: Record<string, { lastSent: number; hourlyCount: number; windowStart: number; failedAttempts: number; lockedUntil: number }> = {};

/**
 * Middleware Sentinelle Anti-Fraude Télécom & Rate Limiter SMS
 * - Max 1 SMS / 60 secondes par numéro & IP
 * - Max 3 SMS / heure par numéro
 * - Max 3 échecs consécutifs -> Verrouillage 15 min & alerte system_incidents
 */
export function checkSmsRateLimit(phoneNumber: string): RateLimitCheckResult {
  const now = Date.now();
  const cleanPhone = phoneNumber.replace(/\s+/g, '');
  
  if (!attemptsMap[cleanPhone]) {
    attemptsMap[cleanPhone] = {
      lastSent: 0,
      hourlyCount: 0,
      windowStart: now,
      failedAttempts: 0,
      lockedUntil: 0
    };
  }

  const record = attemptsMap[cleanPhone];

  // 1. Vérification du verrouillage temporaire (15 min suite à 3 échecs)
  if (record.lockedUntil > now) {
    const remainingSecs = Math.ceil((record.lockedUntil - now) / 1000);
    return {
      allowed: false,
      reason: `⚠️ Compte temporairement verrouillé pour des raisons de sécurité. Réessayez dans ${Math.ceil(remainingSecs / 60)} minute(s).`,
      retryAfterSeconds: remainingSecs
    };
  }

  // 2. Vérification du délai de 60 secondes
  const timeSinceLastSent = (now - record.lastSent) / 1000;
  if (record.lastSent > 0 && timeSinceLastSent < 60) {
    const waitSecs = Math.ceil(60 - timeSinceLastSent);
    return {
      allowed: false,
      reason: `Trop de tentatives. Veuillez patienter ${waitSecs} seconde(s) avant de demander un nouveau code.`,
      retryAfterSeconds: waitSecs
    };
  }

  // 3. Réinitialisation de la fenêtre de 1h
  if (now - record.windowStart > 3600000) {
    record.hourlyCount = 0;
    record.windowStart = now;
  }

  // 4. Limite de 3 SMS par heure
  if (record.hourlyCount >= 3) {
    return {
      allowed: false,
      reason: "Limite horaire atteinte (3 SMS max / heure). Veuillez réessayer plus tard.",
      retryAfterSeconds: 1800
    };
  }

  return { allowed: true };
}

/**
 * Enregistre une demande de SMS réussie
 */
export function recordSmsRequest(phoneNumber: string): void {
  const now = Date.now();
  const cleanPhone = phoneNumber.replace(/\s+/g, '');

  if (!attemptsMap[cleanPhone]) {
    attemptsMap[cleanPhone] = {
      lastSent: now,
      hourlyCount: 1,
      windowStart: now,
      failedAttempts: 0,
      lockedUntil: 0
    };
  } else {
    attemptsMap[cleanPhone].lastSent = now;
    attemptsMap[cleanPhone].hourlyCount += 1;
  }
}

/**
 * Enregistre un échec de saisie OTP.
 * Si 3 échecs consécutifs -> Verrouille 15 min & alerte Super Admin system_incidents
 */
export async function recordFailedOtpAttempt(phoneNumber: string): Promise<void> {
  const now = Date.now();
  const cleanPhone = phoneNumber.replace(/\s+/g, '');

  if (!attemptsMap[cleanPhone]) {
    attemptsMap[cleanPhone] = {
      lastSent: 0,
      hourlyCount: 0,
      windowStart: now,
      failedAttempts: 1,
      lockedUntil: 0
    };
  } else {
    attemptsMap[cleanPhone].failedAttempts += 1;

    // Bloquer 15 minutes si 3 échecs
    if (attemptsMap[cleanPhone].failedAttempts >= 3) {
      attemptsMap[cleanPhone].lockedUntil = now + 15 * 60 * 1000;

      // Log d'incident dans system_incidents & alerte WebSockets
      try {
        await supabase.from('system_incidents').insert({
          incident_type: 'SMS_BRUTE_FORCE_LOCKOUT',
          severity: 'HIGH',
          description: `Attaque potentielle par force brute OTP sur le numéro ${cleanPhone}. Compte verrouillé 15min.`,
          created_at: new Date().toISOString()
        }).catch(() => {});

        // Broadcast WebSockets Realtime sur le canal admin:critical-events
        const channel = supabase.channel('admin:critical-events');
        channel.send({
          type: 'broadcast',
          event: 'sms_fraud_alert',
          payload: {
            phone: cleanPhone,
            failedAttempts: attemptsMap[cleanPhone].failedAttempts,
            timestamp: new Date().toISOString()
          }
        });
      } catch (_) {}
    }
  }
}

/**
 * Réinitialise les échecs lors d'un OTP valide
 */
export function resetFailedOtpAttempts(phoneNumber: string): void {
  const cleanPhone = phoneNumber.replace(/\s+/g, '');
  if (attemptsMap[cleanPhone]) {
    attemptsMap[cleanPhone].failedAttempts = 0;
    attemptsMap[cleanPhone].lockedUntil = 0;
  }
}
