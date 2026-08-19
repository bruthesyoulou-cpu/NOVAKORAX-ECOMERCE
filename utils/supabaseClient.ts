import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseAnonKey && typeof window !== 'undefined') {
  console.warn("Attention: La clé NEXT_PUBLIC_SUPABASE_ANON_KEY de Supabase n'est pas définie dans vos variables d'environnement. Assurez-vous d'avoir créé votre fichier .env.local.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
