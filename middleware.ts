import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Structure pour le Rate Limiter en mémoire
interface RateLimitInfo {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitInfo>();

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 100; // 100 requêtes par minute par IP par défaut
const SENSITIVE_MAX_REQUESTS = 10; // 10 requêtes par minute pour les routes sensibles

// Liste des routes sensibles nécessitant un rate limiting plus strict
const SENSITIVE_ROUTES = ['/login', '/api/auth', '/api/admin'];

// Nettoyage régulier de la Map pour éviter les fuites de mémoire (toutes les 10 minutes)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of rateLimitMap.entries()) {
      if (now > value.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }, 10 * 60 * 1000);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Rate Limiting anti-brute force
  const ip = req.ip || req.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';
  const now = Date.now();
  const isSensitive = SENSITIVE_ROUTES.some(route => pathname.startsWith(route));
  const limit = isSensitive ? SENSITIVE_MAX_REQUESTS : MAX_REQUESTS_PER_WINDOW;
  const rateLimitKey = `${ip}:${isSensitive ? 'sensitive' : 'normal'}`;

  let rateLimitInfo = rateLimitMap.get(rateLimitKey);

  if (!rateLimitInfo) {
    rateLimitInfo = {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW_MS
    };
    rateLimitMap.set(rateLimitKey, rateLimitInfo);
  } else {
    if (now > rateLimitInfo.resetTime) {
      rateLimitInfo.count = 1;
      rateLimitInfo.resetTime = now + RATE_LIMIT_WINDOW_MS;
    } else {
      rateLimitInfo.count++;
    }
  }

  if (rateLimitInfo.count > limit) {
    const retryAfter = Math.ceil((rateLimitInfo.resetTime - now) / 1000);
    return new NextResponse(
      JSON.stringify({ 
        error: "Trop de requêtes. Limite anti-brute force dépassée.",
        retryAfterSeconds: retryAfter
      }),
      { 
        status: 429, 
        headers: { 
          'Content-Type': 'application/json',
          'Retry-After': String(retryAfter)
        } 
      }
    );
  }
  
  // 1. Protection CSRF (Cross-Site Request Forgery) pour les requêtes mutantes
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const origin = req.headers.get('origin');
    const host = req.headers.get('host');
    const referer = req.headers.get('referer');

    if (origin) {
      const originUrl = new URL(origin);
      if (originUrl.host !== host) {
        return new NextResponse(
          JSON.stringify({ error: "Violation CSRF détectée : Origine non autorisée." }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
    } else if (referer) {
      const refererUrl = new URL(referer);
      if (refererUrl.host !== host) {
        return new NextResponse(
          JSON.stringify({ error: "Violation CSRF détectée : Référent non autorisé." }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
    } else {
      // Bloquer les requêtes d'API mutantes sans Origin ni Referer
      if (pathname.startsWith('/api')) {
        return new NextResponse(
          JSON.stringify({ error: "Requête bloquée : Origine manquante." }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }
  }

  // Création d'une réponse de base
  let response = NextResponse.next();

  // 2. Récupérer le jeton admin depuis les cookies sécurisés
  const isAdminUnlocked = req.cookies.get('novakorax_admin_token')?.value === 'true';

  // 3. Protection des routes et APIs Administrateur (/admin/* et /api/admin/*)
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (!isAdminUnlocked) {
      const loginUrl = new URL('/login', req.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 4. Validation Supabase Auth & Rotation des Tokens sécurisés
  const accessToken = req.cookies.get('sb-access-token')?.value;
  const refreshToken = req.cookies.get('sb-refresh-token')?.value;

  if (accessToken || refreshToken) {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    });

    let sessionValid = false;

    if (accessToken) {
      const { data: { user }, error } = await supabase.auth.getUser(accessToken);
      if (user && !error) {
        sessionValid = true;
      }
    }

    // Si le token d'accès a expiré mais qu'on a le refresh token -> on applique la rotation
    if (!sessionValid && refreshToken) {
      const { data, error } = await supabase.auth.setSession({
        access_token: '',
        refresh_token: refreshToken,
      });

      if (data?.session && !error) {
        sessionValid = true;

        // Créer une nouvelle réponse pour y injecter les cookies rafraîchis
        response = NextResponse.next();

        // Rotation des cookies sécurisés HttpOnly avec les nouveaux tokens
        response.cookies.set('sb-access-token', data.session.access_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: data.session.expires_in,
          path: '/',
        });

        response.cookies.set('sb-refresh-token', data.session.refresh_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 60 * 60 * 24 * 30, // 30 jours
          path: '/',
        });
      } else {
        // En cas d'échec du refresh (par exemple token révoqué), on nettoie les cookies obsolètes
        response = NextResponse.next();
        response.cookies.delete('sb-access-token');
        response.cookies.delete('sb-refresh-token');
        response.cookies.delete('novakorax_user_session');
      }
    }
  }

  // 5. En-têtes HTTP de sécurité globale (Protection XSS, Clickjacking, MIME sniffing, CSP et CORS)
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');

  // En-têtes CORS
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (origin) {
    const originUrl = new URL(origin);
    if (originUrl.host === host) {
      response.headers.set('Access-Control-Allow-Origin', origin);
    }
  } else {
    response.headers.set('Access-Control-Allow-Origin', 'self');
  }
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  response.headers.set('Access-Control-Allow-Credentials', 'true');

  // Content Security Policy (CSP) robuste
  // Permet le fonctionnement interne de Next.js tout en bloquant les injections de scripts non autorisés
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: https: blob:; " +
    "font-src 'self' data:; " +
    "object-src 'none'; " +
    "base-uri 'self'; " +
    "form-action 'self'; " +
    "frame-ancestors 'none'; " +
    `connect-src 'self' ${supabaseUrl} wss://${new URL(supabaseUrl).host};`
  );
}
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
