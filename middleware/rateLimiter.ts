import { NextRequest, NextResponse } from 'next/server';

interface RateLimitOptions {
  maxRequests?: number;
  windowMs?: number;
}

interface RequestRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RequestRecord>();

/**
 * 🛡️ Middleware d'application de limitation de débit (Rate Limiting) pour les API Next.js.
 * Utilise l'adresse IP cliente ou l'en-tête x-forwarded-for comme clé d'identification.
 * Retourne un NextResponse avec le statut 429 si la limite est dépassée, ou null si la requête est autorisée.
 */
export function applyRateLimit(
  req: NextRequest,
  options: RateLimitOptions = {}
): NextResponse | null {
  const maxRequests = options.maxRequests ?? 60;
  const windowMs = options.windowMs ?? 60 * 1000;

  // Déterminer l'identifiant client unique (IP cliente + route)
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : req.headers.get('x-real-ip') || '127.0.0.1';
  const route = req.nextUrl?.pathname || 'global_api';
  const key = `${ip}:${route}`;

  const now = Date.now();
  const record = rateLimitStore.get(key) || { timestamps: [] };

  // Filtrer les timestamps valides dans la fenêtre glissante
  const validTimestamps = record.timestamps.filter((timestamp) => now - timestamp < windowMs);

  if (validTimestamps.length >= maxRequests) {
    const oldestTimestamp = validTimestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldestTimestamp + windowMs - now) / 1000));

    return NextResponse.json(
      {
        success: false,
        error: 'Too Many Requests',
        message: `Limite de requêtes dépassée. Réessayez dans ${retryAfterSeconds} secondes.`
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfterSeconds),
          'X-RateLimit-Limit': String(maxRequests),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil((oldestTimestamp + windowMs) / 1000))
        }
      }
    );
  }

  // Enregistrer le timestamp courant
  validTimestamps.push(now);
  rateLimitStore.set(key, { timestamps: validTimestamps });

  return null;
}
