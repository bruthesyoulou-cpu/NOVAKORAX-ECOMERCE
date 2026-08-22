import { NextRequest, NextResponse } from 'next/server';

/**
 * 🛡️ AGENT SÉCURITÉ & POLICE — RATE LIMITER & ANTI-BOT / ANTI-SCRAPING
 * Algorithme à fenêtre glissante (Sliding Window Counter) pour protéger les routes sensibles.
 */

interface RateLimitConfig {
  maxRequests: number; // Nombre max de requêtes autorisées
  windowMs: number;    // Durée de la fenêtre en millisecondes
}

interface RequestRecord {
  timestamps: number[];
  flaggedAsBot: boolean;
}

// Mémoire locale de la sentinelle (Nettoyée automatiquement)
const ipRequestStore = new Map<string, RequestRecord>();

const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 40,
  windowMs: 60 * 1000, // 1 minute
};

const ROUTE_CONFIGS: Record<string, RateLimitConfig> = {
  '/api/public/verify': { maxRequests: 30, windowMs: 60 * 1000 },
  '/api/search/visual': { maxRequests: 20, windowMs: 60 * 1000 },
  '/api/sentinel/report-and-heal': { maxRequests: 60, windowMs: 60 * 1000 },
};

// Signature d'agents suspects (Scrapers connus & bots malveillants)
const SUSPICIOUS_USER_AGENTS = [
  'curl', 'wget', 'python-requests', 'scrapy', 'headlesschrome', 'phantomjs', 'selenium', 'puppeteer'
];

/**
 * 🔍 1. Vérification du Rate Limiting et Détection Anti-Bot
 */
export function checkRateLimit(
  req: NextRequest, 
  customConfig?: RateLimitConfig
): {
  isAllowed: boolean;
  remaining: number;
  resetSeconds: number;
  isBotSuspected: boolean;
  clientIp: string;
} {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 
             req.headers.get('x-real-ip') || 
             '127.0.0.1';

  const userAgent = (req.headers.get('user-agent') || '').toLowerCase();
  const path = req.nextUrl.pathname;
  const config = customConfig || ROUTE_CONFIGS[path] || DEFAULT_CONFIG;

  const now = Date.now();
  const isBot = SUSPICIOUS_USER_AGENTS.some(bot => userAgent.includes(bot));

  let record = ipRequestStore.get(ip);
  if (!record) {
    record = { timestamps: [], flaggedAsBot: isBot };
    ipRequestStore.set(ip, record);
  }

  // Filtrer les requêtes en dehors de la fenêtre glissante
  record.timestamps = record.timestamps.filter(ts => now - ts < config.windowMs);

  // Si détecté comme bot non déclaré, diviser le seuil par 3
  const effectiveMax = isBot ? Math.max(5, Math.floor(config.maxRequests / 3)) : config.maxRequests;

  if (record.timestamps.length >= effectiveMax) {
    const oldestTimestamp = record.timestamps[0];
    const resetSeconds = Math.ceil((oldestTimestamp + config.windowMs - now) / 1000);

    return {
      isAllowed: false,
      remaining: 0,
      resetSeconds: Math.max(1, resetSeconds),
      isBotSuspected: isBot,
      clientIp: ip,
    };
  }

  record.timestamps.push(now);

  // Nettoyage régulier pour éviter les fuites de mémoire (store max 5000 IPs)
  if (ipRequestStore.size > 5000) {
    for (const [key, val] of ipRequestStore.entries()) {
      if (val.timestamps.length === 0) ipRequestStore.delete(key);
    }
  }

  return {
    isAllowed: true,
    remaining: effectiveMax - record.timestamps.length,
    resetSeconds: Math.ceil(config.windowMs / 1000),
    isBotSuspected: isBot,
    clientIp: ip,
  };
}

/**
 * 🛡️ 2. Middleware Helper prêt à l'emploi pour Route Handlers
 */
export function applyRateLimit(req: NextRequest, config?: RateLimitConfig): NextResponse | null {
  const result = checkRateLimit(req, config);

  if (!result.isAllowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Trop de requêtes détectées (Rate Limit Anti-Scraping Sentinelle).",
        message: `Veuillez patienter ${result.resetSeconds} secondes avant de réessayer.`,
        retryAfter: result.resetSeconds,
      },
      {
        status: 429,
        headers: {
          'Retry-After': result.resetSeconds.toString(),
          'X-RateLimit-Limit': (config?.maxRequests || DEFAULT_CONFIG.maxRequests).toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': result.resetSeconds.toString(),
        },
      }
    );
  }

  return null;
}
