import { NextRequest, NextResponse } from 'next/server';
import { runFullTablesDiagnostics } from '@/lib/diagnostics/tablesPing';
import { applyRateLimit } from '@/middleware/rateLimiter';

/**
 * 🛠️ API REST ADMIN : PING EXHAUSTIF DES TABLES SUPABASE & PONT ADMIN ↔ CLIENT
 * Interroge l'ensemble des 29 tables du schéma PostgreSQL, mesure les latences individuelles,
 * vérifie l'état RLS et le pont de données Admin/Client, puis renvoie un rapport JSON complet.
 */
export async function GET(req: NextRequest) {
  // Optionnel : Protection Rate Limit pour éviter les abus de requêtes de diagnostic
  try {
    const rateLimitResponse = applyRateLimit(req, { maxRequests: 20, windowMs: 60 * 1000 });
    if (rateLimitResponse) return rateLimitResponse;
  } catch {
    // Continuer si le middleware de rate limit est en bypass local
  }

  try {
    const report = await runFullTablesDiagnostics();

    return NextResponse.json({
      success: true,
      data: report,
    }, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error: any) {
    console.error('❌ Erreur API /api/admin/tables-ping :', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Erreur interne lors du diagnostic des tables',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
