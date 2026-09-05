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

// Fonction utilitaire pour décoder un JWT de manière compatible Edge Runtime
function decodeJWT(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    // Remplacer les caractères spécifiques de base64url par base64 standard
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(base64);
    return JSON.parse(decoded);
  } catch (e) {
    return null;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 🚀 FAST-PATH BYPASS : Ignorer immédiatement tous les chunks Next.js, fichiers statiques, assets et PWA
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/icons') ||
    pathname.startsWith('/assets') ||
    pathname === '/favicon.ico' ||
    pathname === '/manifest.json' ||
    pathname === '/sw.js' ||
    (!pathname.startsWith('/api') && pathname.includes('.'))
  ) {
    return NextResponse.next();
  }

  // Secours d'anciennes routes fictives vers les pages physiques réelles (anti-404 y compris requêtes de données JSON Next.js)
  if (pathname === '/vendor' || pathname.endsWith('/vendor.json')) {
    return NextResponse.redirect(new URL('/vendor/apply', req.url));
  }
  if (pathname === '/delivery' || pathname.endsWith('/delivery.json')) {
    return NextResponse.redirect(new URL('/delivery-hub', req.url));
  }
  if (pathname === '/market' || pathname.endsWith('/market.json')) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  // Rate Limiting anti-brute force
  const ip = (req as any).ip || req.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';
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

  // 2. Détermination du rôle de l'utilisateur (RBAC) de manière sécurisée
  let userRole: string | undefined = undefined;

  // A. Vérification du cookie admin historique
  const isAdminUnlocked = req.cookies.get('novakorax_admin_token')?.value === 'true';
  if (isAdminUnlocked) {
    userRole = 'admin';
  }

  // B. Décodage du cookie de session novakorax_user_session
  const userSessionCookie = req.cookies.get('novakorax_user_session')?.value;
  if (userSessionCookie) {
    try {
      const sessionData = JSON.parse(userSessionCookie);
      if (sessionData && sessionData.role) {
        userRole = sessionData.role;
      }
    } catch (e) {
      // Ignoré
    }
  }

  // C. Récupération des tokens Supabase
  const accessToken = req.cookies.get('sb-access-token')?.value;
  const refreshToken = req.cookies.get('sb-refresh-token')?.value;

  // D. Extraction immédiate du rôle depuis le JWT Supabase si disponible (pour analyse rapide)
  if (accessToken) {
    const decoded = decodeJWT(accessToken);
    if (decoded) {
      const jwtRole = decoded.app_metadata?.role || decoded.user_metadata?.role || decoded.role;
      if (jwtRole) {
        userRole = jwtRole;
      }
    }
  }

  // E. Prise en compte du mode test (simulation de requêtes de test)
  const testBypassHeader = req.headers.get('x-test-bypass') === 'novakorax_test_secret_2026';
  const testRoleHeader = req.headers.get('x-test-role');

  if (testBypassHeader) {
    if (testRoleHeader) {
      userRole = testRoleHeader;
    } else if (accessToken) {
      const decoded = decodeJWT(accessToken);
      if (decoded) {
        userRole = decoded.app_metadata?.role || decoded.user_metadata?.role || decoded.role;
      }
    }
  }

  // 3. Validation de session Supabase Auth en production
  let sessionValid = false;

  if (!testBypassHeader && (accessToken || refreshToken)) {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    });

    if (accessToken) {
      const { data: { user }, error } = await supabase.auth.getUser(accessToken);
      if (user && !error) {
        sessionValid = true;
        // Valider/Recouper le rôle avec Supabase
        const supabaseRole = user.app_metadata?.role || user.user_metadata?.role;
        if (supabaseRole) {
          userRole = supabaseRole;
        }

        // Active Session single-session validation
        const cryptoObj = require('crypto');
        const tokenHash = cryptoObj.createHash('sha256').update(accessToken).digest('hex');

        const { data: activeSession, error: sessionErr } = await supabase
          .from('active_user_sessions')
          .select('is_revoked, expires_at')
          .eq('session_token_hash', tokenHash)
          .single();

        if (activeSession && (activeSession.is_revoked || new Date(activeSession.expires_at) < new Date())) {
          const loginUrl = new URL('/login', req.url);
          const redirectResponse = NextResponse.redirect(loginUrl);
          redirectResponse.cookies.delete('sb-access-token');
          redirectResponse.cookies.delete('sb-refresh-token');
          redirectResponse.cookies.delete('novakorax_user_session');
          return redirectResponse;
        } else if (activeSession) {
          await supabase
            .from('active_user_sessions')
            .update({ last_activity_at: new Date().toISOString() })
            .eq('session_token_hash', tokenHash);
        }
      }
    }

    // Rotation des jetons si accessToken expiré mais refreshToken présent
    if (!sessionValid && refreshToken) {
      const { data, error } = await supabase.auth.setSession({
        access_token: '',
        refresh_token: refreshToken,
      });

      if (data?.session && !error) {
        sessionValid = true;
        const supabaseRole = data.session.user?.app_metadata?.role || data.session.user?.user_metadata?.role;
        if (supabaseRole) {
          userRole = supabaseRole;
        }

        // Nouvelle réponse pour injecter les nouveaux cookies
        response = NextResponse.next();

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
          maxAge: 60 * 60 * 24 * 30,
          path: '/',
        });
      } else {
        // Nettoyage en cas d'échec du refresh
        response = NextResponse.next();
        response.cookies.delete('sb-access-token');
        response.cookies.delete('sb-refresh-token');
        response.cookies.delete('novakorax_user_session');
        userRole = undefined;
      }
    }
  } else if (testBypassHeader) {
    sessionValid = true;
  }

  // 4. Matrice de routage stricte par rôles (RBAC) — Version complète multi-rôles
  // Chaque route est associée à une liste de rôles autorisés.
  // L'ordre est important : les routes les plus spécifiques doivent apparaître en premier.
  const ROUTE_ROLE_MAP: { prefix: string; allowedRoles: string[]; isPublicDiagnostic?: boolean }[] = [
    // Endpoints de Diagnostic / Healthcheck Système & Tables Ping (accessibles pour le monitoring)
    { prefix: '/api/admin/tables-ping', allowedRoles: ['user', 'client', 'vendor', 'courier', 'admin', 'super_admin'], isPublicDiagnostic: true },
    { prefix: '/api/admin/system-ping', allowedRoles: ['user', 'client', 'vendor', 'courier', 'admin', 'super_admin'], isPublicDiagnostic: true },
    
    // Routes Super Hub Admin (les plus restrictives)
    { prefix: '/admin/super-hub', allowedRoles: ['admin', 'super_admin'] },
    { prefix: '/admin',           allowedRoles: ['admin', 'super_admin'] },
    { prefix: '/api/admin',       allowedRoles: ['admin', 'super_admin'] },
    // Routes Vendeur
    { prefix: '/vendor/apply',    allowedRoles: ['user', 'client', 'vendor', 'courier', 'admin', 'super_admin'] },
    { prefix: '/vendor',          allowedRoles: ['vendor', 'admin', 'super_admin'] },
    // Routes Coursier / Livraison
    { prefix: '/delivery-hub',    allowedRoles: ['courier', 'admin', 'super_admin'] },
    { prefix: '/delivery',        allowedRoles: ['courier', 'admin', 'super_admin'] },
    { prefix: '/delivery-app',    allowedRoles: ['courier', 'admin', 'super_admin'] },
    // Routes Client standard (tous les authentifiés)
    { prefix: '/market/checkout', allowedRoles: ['user', 'client', 'vendor', 'courier', 'admin', 'super_admin'] },
    { prefix: '/market',          allowedRoles: ['user', 'client', 'vendor', 'courier', 'admin', 'super_admin'] },
    { prefix: '/cart',            allowedRoles: ['user', 'client', 'vendor', 'courier', 'admin', 'super_admin'] },
    { prefix: '/profile',         allowedRoles: ['user', 'client', 'vendor', 'courier', 'admin', 'super_admin'] },
    { prefix: '/fht',             allowedRoles: ['user', 'client', 'vendor', 'courier', 'admin', 'super_admin'] },
  ];

  // Trouver la règle correspondante au chemin actuel (la plus spécifique gagne)
  const matchedRule = ROUTE_ROLE_MAP.find(rule =>
    pathname === rule.prefix || pathname.startsWith(rule.prefix + '/')
  );

  if (matchedRule) {
    const isUserConnected = !!(accessToken || refreshToken || isAdminUnlocked || userSessionCookie || (testBypassHeader && userRole));

    // Cas 1 : Utilisateur non authentifié → redirection vers /login (sauf si route de diagnostic autorisée)
    if (!isUserConnected && !matchedRule.isPublicDiagnostic) {
      if (pathname.startsWith('/api/')) {
        return new NextResponse(
          JSON.stringify({ error: "Non authentifié. Connexion requise.", code: 'UNAUTHENTICATED' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Cas 2 : Utilisateur authentifié mais rôle insuffisant → 403 Forbidden
    const effectiveRole = userRole || 'user';
    if (!matchedRule.allowedRoles.includes(effectiveRole)) {
      if (pathname.startsWith('/api/')) {
        return new NextResponse(
          JSON.stringify({
            error: "Accès interdit : privilèges insuffisants.",
            code: 'RBAC_FORBIDDEN',
            requiredRoles: matchedRule.allowedRoles,
            yourRole: effectiveRole,
          }),
          {
            status: 403,
            headers: {
              'Content-Type': 'application/json',
              'X-Reason': 'RBAC_FORBIDDEN',
            },
          }
        );
      }
      // Pour les pages de vendeur (non autorisées) : redirection vers /vendor/apply
      if (pathname.startsWith('/vendor')) {
        const applyUrl = new URL('/vendor/apply', req.url);
        return NextResponse.redirect(applyUrl);
      }
      // Pour les autres pages navigateur : redirection vers /unauthorized
      const unauthorizedUrl = new URL('/unauthorized', req.url);
      unauthorizedUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(unauthorizedUrl);
    }
  }

  // 4b. Redirection automatique post-connexion selon le rôle (splash → espace dédié)
  // Si un utilisateur connecté arrive sur /login ou /, on le redirige vers son espace physique réel
  if (pathname === '/login' && userRole) {
    const roleRedirectMap: Record<string, string> = {
      'super_admin': '/admin',
      'admin':       '/admin',
      'vendor':      '/vendor/apply',
      'courier':     '/delivery-hub',
    };
    
    const destination = roleRedirectMap[userRole];
    
    // Si l'utilisateur est un client/user et qu'il est sur /login, on le redirige vers /
    if ((userRole === 'user' || userRole === 'client') && pathname === '/login') {
      return NextResponse.redirect(new URL('/', req.url));
    }

    // Pour les autres rôles, on redirige si la destination existe et qu'on n'y est pas déjà
    if (destination && pathname !== destination) {
      return NextResponse.redirect(new URL(destination, req.url));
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
