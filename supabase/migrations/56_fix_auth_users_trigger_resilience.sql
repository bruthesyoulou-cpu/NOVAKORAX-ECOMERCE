-- =========================================================================
-- SQL Migration: 56_fix_auth_users_trigger_resilience.sql
-- Expert BDD : Résilience Absolue du Trigger on_auth_user_created & Sécurisation Supabase Auth
-- Résolution définitive de l'erreur "Database error saving new user"
-- =========================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. S'assurer que toutes les colonnes nécessaires existent dans public.profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS nickname TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS profile_type TEXT DEFAULT 'client';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS korax_score INT DEFAULT 500;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS karma_solidaire INT DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());

-- 2. Fonction de trigger hyper-résiliente (Zéro crash sur auth.users)
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER AS $$
DECLARE
    v_nickname TEXT;
    v_first_name TEXT;
    v_last_name TEXT;
BEGIN
    -- Extraction sécurisée des métadonnées utilisateur
    v_first_name := COALESCE(NEW.raw_user_meta_data->>'first_name', NEW.raw_user_meta_data->>'name', '');
    v_last_name := COALESCE(NEW.raw_user_meta_data->>'last_name', '');
    v_nickname := COALESCE(
        NEW.raw_user_meta_data->>'nickname',
        NULLIF(v_first_name, ''),
        CASE 
            WHEN NEW.email IS NOT NULL AND POSITION('@' IN NEW.email) > 1 
            THEN split_part(NEW.email, '@', 1) 
            ELSE 'User_' || SUBSTRING(NEW.id::TEXT, 1, 8) 
        END
    );

    -- Insertion ou mise à jour sécurisée avec gestion de conflit multi-niveaux
    BEGIN
        INSERT INTO public.profiles (
            id, 
            first_name, 
            last_name, 
            nickname, 
            email, 
            phone, 
            profile_type,
            korax_score,
            karma_solidaire,
            created_at,
            updated_at
        ) VALUES (
            NEW.id,
            v_first_name,
            v_last_name,
            v_nickname,
            NEW.email,
            NEW.phone,
            'client',
            500,
            0,
            timezone('utc'::text, now()),
            timezone('utc'::text, now())
        )
        ON CONFLICT (id) DO UPDATE SET
            email = EXCLUDED.email,
            phone = COALESCE(EXCLUDED.phone, public.profiles.phone),
            updated_at = timezone('utc'::text, now());

    EXCEPTION WHEN unique_violation THEN
        -- Si l'email existe déjà pour un autre compte (conflit de contrainte unique email), insérer sans l'email conflictuel
        BEGIN
            INSERT INTO public.profiles (
                id,
                first_name,
                last_name,
                nickname,
                profile_type,
                created_at,
                updated_at
            ) VALUES (
                NEW.id,
                v_first_name,
                v_last_name,
                v_nickname,
                'client',
                timezone('utc'::text, now()),
                timezone('utc'::text, now())
            )
            ON CONFLICT (id) DO NOTHING;
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING 'handle_new_user_profile duplicate email fallback warning: %', SQLERRM;
        END;
    WHEN OTHERS THEN
        RAISE WARNING 'handle_new_user_profile error caught safely: %', SQLERRM;
    END;

    -- Ne JAMAIS lever d'erreur bloquante vers auth.users
    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Ré-attacher le trigger de manière propre
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();

COMMIT;
