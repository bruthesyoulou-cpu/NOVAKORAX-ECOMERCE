import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

/**
 * Retourne un client Supabase configuré avec le token de session de l'utilisateur.
 * Cela permet de respecter toutes les politiques RLS.
 */
export async function getSupabaseUserClient() {
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;
  
  if (!token) {
    return null;
  }
  
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    auth: { persistSession: false }
  });
}

/**
 * Récupère les données de l'utilisateur actuellement authentifié.
 */
export async function getAuthenticatedUser() {
  const client = await getSupabaseUserClient();
  if (!client) {
    return null;
  }
  
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) {
    return null;
  }
  
  return user;
}
