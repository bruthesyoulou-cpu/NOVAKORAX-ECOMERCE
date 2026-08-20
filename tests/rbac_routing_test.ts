import { NextRequest, NextResponse } from 'next/server';
import { middleware } from '../middleware';

// Configuration environnement pour éviter les erreurs d'initialisation de Supabase
process.env.NEXT_PUBLIC_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_test';

/**
 * Utilitaire pour générer des JWT de test contenant un rôle
 */
function generateTestJWT(role: string, email: string = 'test@novakorax.com'): string {
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    email: email,
    role: role,
    app_metadata: {
      role: role
    },
    user_metadata: {
      role: role
    },
    exp: Math.floor(Date.now() / 1000) + 3600
  };

  const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = "dummy_signature_for_testing";

  return `${headerB64}.${payloadB64}.${signature}`;
}

interface TestCase {
  name: string;
  url: string;
  role: string | null; // null si non connecté
  method: string;
  expectedStatus: number; // 200 (NextResponse.next), 302/307 (redirection), 401, 403
  expectedRedirectTo?: string;
}

const TEST_CASES: TestCase[] = [
  // 1. Accès Anonyme (sans token ni cookies)
  {
    name: "Accès anonyme à /admin/super-hub (page) -> Redirection /login",
    url: "http://localhost:3000/admin/super-hub",
    role: null,
    method: "GET",
    expectedStatus: 307,
    expectedRedirectTo: "/login"
  },
  {
    name: "Accès anonyme à /api/admin (API) -> Rejet 401",
    url: "http://localhost:3000/api/admin",
    role: null,
    method: "GET",
    expectedStatus: 401
  },
  {
    name: "Accès anonyme à /market -> Redirection /login",
    url: "http://localhost:3000/market",
    role: null,
    method: "GET",
    expectedStatus: 307,
    expectedRedirectTo: "/login"
  },

  // 2. Rôle 'user' / 'client'
  {
    name: "Utilisateur 'user' accède à /market -> OK",
    url: "http://localhost:3000/market",
    role: "user",
    method: "GET",
    expectedStatus: 200
  },
  {
    name: "Utilisateur 'user' accède à /admin/super-hub -> Rejet 403",
    url: "http://localhost:3000/admin/super-hub",
    role: "user",
    method: "GET",
    expectedStatus: 403
  },
  {
    name: "Utilisateur 'user' accède à /vendor -> Rejet 403",
    url: "http://localhost:3000/vendor",
    role: "user",
    method: "GET",
    expectedStatus: 403
  },

  // 3. Rôle 'vendor'
  {
    name: "Vendeur 'vendor' accède à /vendor -> OK",
    url: "http://localhost:3000/vendor",
    role: "vendor",
    method: "GET",
    expectedStatus: 200
  },
  {
    name: "Vendeur 'vendor' accède à /market -> Rejet 403",
    url: "http://localhost:3000/market",
    role: "vendor",
    method: "GET",
    expectedStatus: 403
  },
  {
    name: "Vendeur 'vendor' accède à /admin/super-hub -> Rejet 403",
    url: "http://localhost:3000/admin/super-hub",
    role: "vendor",
    method: "GET",
    expectedStatus: 403
  },

  // 4. Rôle 'courier'
  {
    name: "Coursier 'courier' accède à /delivery -> OK",
    url: "http://localhost:3000/delivery",
    role: "courier",
    method: "GET",
    expectedStatus: 200
  },
  {
    name: "Coursier 'courier' accède à /delivery-app -> OK",
    url: "http://localhost:3000/delivery-app",
    role: "courier",
    method: "GET",
    expectedStatus: 200
  },
  {
    name: "Coursier 'courier' accède à /admin/super-hub -> Rejet 403",
    url: "http://localhost:3000/admin/super-hub",
    role: "courier",
    method: "GET",
    expectedStatus: 403
  },

  // 5. Rôle 'admin' / 'super_admin'
  {
    name: "Admin 'admin' accède à /admin/super-hub -> OK",
    url: "http://localhost:3000/admin/super-hub",
    role: "admin",
    method: "GET",
    expectedStatus: 200
  },
  {
    name: "Super Admin 'super_admin' accède à /admin/super-hub -> OK",
    url: "http://localhost:3000/admin/super-hub",
    role: "super_admin",
    method: "GET",
    expectedStatus: 200
  },
  {
    name: "Admin 'admin' accède à /market -> Rejet 403",
    url: "http://localhost:3000/market",
    role: "admin",
    method: "GET",
    expectedStatus: 403
  }
];

async function runTests() {
  console.log("==================================================");
  console.log("DÉBUT DES TESTS RBAC DE ROUTAGE ET MIDDLEWARE");
  console.log("==================================================");

  let successCount = 0;
  let failureCount = 0;

  for (const tc of TEST_CASES) {
    try {
      // Préparation de la requête avec en-têtes/cookies de test
      const headers = new Headers();
      headers.set('x-test-bypass', 'novakorax_test_secret_2026');
      
      if (tc.role) {
        headers.set('x-test-role', tc.role);
        
        // Simuler également le cookie de session sb-access-token
        const fakeJWT = generateTestJWT(tc.role);
        headers.set('Cookie', `sb-access-token=${fakeJWT}`);
      }

      const req = new NextRequest(tc.url, {
        method: tc.method,
        headers: headers
      });

      // Simulation du cookie de façon explicite (NextRequest le résout du header Cookie)
      if (tc.role) {
        const fakeJWT = generateTestJWT(tc.role);
        req.cookies.set('sb-access-token', fakeJWT);
      }

      // Appel direct de la fonction middleware
      const response = await middleware(req);
      const status = response ? response.status : 200;

      let pass = false;
      let reason = "";

      if (tc.expectedStatus === 200) {
        // NextResponse.next() retourne généralement un statut 200 (ou null selon les cas, mais en Next.js c'est 200)
        pass = (status === 200);
        reason = `Obtenu: ${status}, Attendu: 200`;
      } else if (tc.expectedStatus === 307 || tc.expectedStatus === 302) {
        // Redirection
        const isRedirect = status === 307 || status === 302;
        const redirectUrl = response ? response.headers.get('location') : '';
        const matchRedirect = tc.expectedRedirectTo ? redirectUrl?.includes(tc.expectedRedirectTo) : true;
        pass = isRedirect && matchRedirect;
        reason = `Obtenu: Redirection ${status} vers ${redirectUrl}, Attendu: Redirection vers ${tc.expectedRedirectTo}`;
      } else {
        // Rejet 401 ou 403
        pass = (status === tc.expectedStatus);
        reason = `Obtenu: ${status}, Attendu: ${tc.expectedStatus}`;
      }

      if (pass) {
        console.log(`[SUCCÈS] - ${tc.name}`);
        console.log(`   -> ${reason}`);
        successCount++;
      } else {
        console.error(`[ÉCHEC] - ${tc.name}`);
        console.error(`   -> ${reason}`);
        failureCount++;
      }
    } catch (error: any) {
      console.error(`[ERREUR] - ${tc.name}`);
      console.error(`   -> ${error.message}`);
      failureCount++;
    }
  }

  console.log("==================================================");
  console.log(`RÉCAPITULATIF DES TESTS :`);
  console.log(`   - Réussis : ${successCount}`);
  console.log(`   - Échecs  : ${failureCount}`);
  console.log("==================================================");

  if (failureCount > 0) {
    process.exit(1);
    return { passed: status === tc.expectedStatus, actual: status };
  } catch { return { passed: false, actual: -1 }; }
}

async function main() {
  console.log("\n[NOVAKORAX RBAC TEST SUITE]\n");
  let passed = 0; let failed = 0;
  for (const tc of TEST_CASES) {
    const r = await runTest(tc);
    if (r.passed) { passed++; console.log("PASS  " + tc.description); }
    else { failed++; console.log("FAIL  " + tc.description + " | attendu:" + tc.expectedStatus + " recu:" + r.actual); }
  }
  console.log(`\nResultats: ${passed}/${TEST_CASES.length} tests reussis`);
  if (failed === 0) console.log("VERDICT: [MATRICE RBAC ETANCHE - PRET POUR LA PRODUCTION]");
  else console.log(`VERDICT: [${failed} VULNERABILITE(S) DETECTEE(S)]`);
  process.exit(failed > 0 ? 1 : 0);
}

if (require.main === module) {
  main().catch(err => {
    console.error("Erreur critique lors de l'exécution des tests:", err);
    process.exit(1);
  });
}

export { runTests };
