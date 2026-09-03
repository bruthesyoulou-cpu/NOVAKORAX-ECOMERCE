import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { supabase } from '@/utils/supabaseClient';

export async function securityShield(req: NextRequest) {
  // Only protect payment webhooks
  if (req.nextUrl.pathname.startsWith('/api/webhooks/payments')) {
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    
    // Simulate IP whitelist verification
    const isWhitelisted = ip.includes('192.168.') || ip === '127.0.0.1' || ip === '::1'; // Mock for development
    
    if (!isWhitelisted) {
      try {
        await supabase.from('system_incidents').insert({
          incident_type: 'webhook_ip_blocked',
          details: `Blocked unauthorized IP: ${ip}`,
          severity: 'HIGH'
        });
      } catch (err) {
        // Fallback sans .catch()
      }
      return new NextResponse(JSON.stringify({ error: '403 Forbidden - IP non autorisée' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  // En-têtes HTTP OWASP
  const res = NextResponse.next();
  res.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  return res;
}
