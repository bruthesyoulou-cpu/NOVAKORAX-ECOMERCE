import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') ?? '/';

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch (_) {}
          },
        },
      }
    );

    // Échange du code PKCE contre une session utilisateur persistante
    const { data: sessionData, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && sessionData?.user) {
      const user = sessionData.user;
      const metadata = user.user_metadata || {};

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
