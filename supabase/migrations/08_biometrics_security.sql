-- SQL Migration: 08_biometrics_security.sql
-- Module: Biométrie WebAuthn (Face/Touch ID) & 2FA TOTP

-- =========================================================================
-- 1. TABLE: user_authenticators (WebAuthn credentials)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.user_authenticators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    credential_id TEXT NOT NULL UNIQUE,
    credential_public_key TEXT NOT NULL,
    counter BIGINT DEFAULT 0 NOT NULL,
    transports TEXT[] DEFAULT '{}'::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for fast lookup of credentials by user and credential_id
CREATE INDEX IF NOT EXISTS idx_user_authenticators_user_id ON public.user_authenticators(user_id);
CREATE INDEX IF NOT EXISTS idx_user_authenticators_credential_id ON public.user_authenticators(credential_id);

-- Enable RLS for user_authenticators
ALTER TABLE public.user_authenticators ENABLE ROW LEVEL SECURITY;

-- CORRECTIF SÉCURITÉ : La politique SELECT publique était trop permissive.
-- Les credentials WebAuthn ne doivent être lisibles que par leur propriétaire.
-- La vérification d'assertion côté serveur se fait via service_role (bypass RLS).
CREATE POLICY "Users can view their own authenticators"
ON public.user_authenticators FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own authenticators" 
ON public.user_authenticators FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own authenticators" 
ON public.user_authenticators FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own authenticators" 
ON public.user_authenticators FOR DELETE 
USING (auth.uid() = user_id);

-- =========================================================================
-- 2. TABLE: user_totp_secrets (TOTP keys)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.user_totp_secrets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    secret TEXT NOT NULL,
    verified BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for fast lookup by user_id
CREATE INDEX IF NOT EXISTS idx_user_totp_secrets_user_id ON public.user_totp_secrets(user_id);

-- Enable RLS for user_totp_secrets
ALTER TABLE public.user_totp_secrets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own TOTP secrets" 
ON public.user_totp_secrets FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own TOTP secrets" 
ON public.user_totp_secrets FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own TOTP secrets" 
ON public.user_totp_secrets FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own TOTP secrets" 
ON public.user_totp_secrets FOR DELETE 
USING (auth.uid() = user_id);

-- =========================================================================
-- 3. AUTOMATIONS & TRIGGERS (Attach updated_at triggers)
-- =========================================================================
CREATE TRIGGER set_user_authenticators_timestamp
    BEFORE UPDATE ON public.user_authenticators
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

CREATE TRIGGER set_user_totp_secrets_timestamp
    BEFORE UPDATE ON public.user_totp_secrets
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
