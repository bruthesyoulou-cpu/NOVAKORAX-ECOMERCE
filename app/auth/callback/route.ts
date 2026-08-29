import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') ?? '/';

  if (code) {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false }
    });

    // Échange du code PKCE contre une session utilisateur persistante
    const { data: sessionData, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && sessionData?.user) {
      const user = sessionData.user;
      const metadata = user.user_metadata || {};

      // Synchronisation des cookies de session
      const cookieStore = await cookies();
      if (sessionData.session) {
        cookieStore.set('sb-access-token', sessionData.session.access_token, {
          path: '/',
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: sessionData.session.expires_in || 3600
        });
        cookieStore.set('sb-refresh-token', sessionData.session.refresh_token, {
          path: '/',
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 30 // 30 jours
        });
      }

      // Synchronisation automatique du profil souverain dans public.profiles
      const profilePayload = {
        id: user.id,
        email: user.email,
        full_name: metadata.full_name || metadata.name || user.email?.split('@')[0] || 'Utilisateur Korax',
        avatar_url: metadata.avatar_url || metadata.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
        korax_id: `KORAX-ID-${user.id.slice(0, 8).toUpperCase()}`,
        updated_at: new Date().toISOString()
      };

      try {
        await supabase.from('profiles').upsert(profilePayload, { onConflict: 'id' });
      } catch (profileErr) {
        console.warn("Profil callback upsert skipped:", profileErr);
      }

      return NextResponse.redirect(new URL(next, requestUrl.origin));
    }
  }

  // Redirection de secours si échec ou absence de code
  return NextResponse.redirect(new URL('/', requestUrl.origin));
}
