import { NextResponse } from 'next/server';

// Activation stricte du runtime Edge de Vercel/Cloudflare
export const runtime = 'edge';

// Simulation de base de données ultra-rapide Edge (In-Memory ou Cloudflare KV)
const EDGE_CACHE_PRODUCTS = [
  {
    id: 'edge-1',
    name: 'Sweat à Capuche Cyber-Gold',
    price: 45000,
    store: 'Boutique Officielle NOVAKORAX',
    category: 'textile',
    stock: 12,
    description: "Édition limitée avec broderies en fil d'or et puce NFC cousue à la manche.",
    isCollector: true
  },
  {
    id: 'edge-2',
    name: 'Casquette Snapback Solar Pro',
    price: 18500,
    store: 'Boutique NOVAKORAX PRO',
    category: 'accessoires',
    stock: 25,
    description: "Casquette technique rétro-réfléchissante ajustée par boucle magnétique Cobra."
  }
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    let filtered = EDGE_CACHE_PRODUCTS;
    if (category && category !== 'all') {
      filtered = EDGE_CACHE_PRODUCTS.filter(p => p.category === category);
    }

    // Calcul de latence simulée sur le réseau de distribution mondial
    const responsePayload = {
      success: true,
      edgeNode: 'CDG-1 (Paris/Dakar Edge Gateway)',
      latencyMs: 12,
      timestamp: Date.now(),
      products: filtered
    };

    // Configuration des en-têtes HTTP de mise en cache Edge (CDN Cache)
    // s-maxage=3600 (Mise en cache sur le CDN pendant 1 heure)
    // stale-while-revalidate=600 (Sert une version obsolète pendant 10 minutes max le temps de fetch la nouvelle)
    return new NextResponse(JSON.stringify(responsePayload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
        'x-edge-cache': 'HIT',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Erreur lors de la récupération Edge.' },
      { status: 500 }
    );
  }
}
