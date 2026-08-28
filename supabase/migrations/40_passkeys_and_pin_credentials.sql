-- =========================================================================
-- SQL Migration: 40_passkeys_and_pin_credentials.sql
-- Module: Crédentielles Passkeys (FIDO2/WebAuthn) & Hachage Sécurisé du Code PIN
-- =========================================================================

BEGIN;

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABLE USER_PASSKEYS (Stockage des Clés Publiques Biométriques WebAuthn)
CREATE TABLE IF NOT EXISTS public.user_passkeys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    credential_id TEXT UNIQUE NOT NULL,
    public_key TEXT NOT NULL,
    counter INT DEFAULT 0,
    device_name TEXT DEFAULT 'Appareil Biométrique',
    transports JSONB DEFAULT '["internal"]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABLE USER_PINS (Codes PIN Hachés avec Sel Cryptographique SHA-256 / Bcrypt)
CREATE TABLE IF NOT EXISTS public.user_pins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    pin_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    failed_attempts INT DEFAULT 0,
    locked_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. INDEX DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_user_passkeys_user_id ON public.user_passkeys(user_id);
CREATE INDEX IF NOT EXISTS idx_user_passkeys_credential_id ON public.user_passkeys(credential_id);
CREATE INDEX IF NOT EXISTS idx_user_pins_user_id ON public.user_pins(user_id);

-- 5. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.user_passkeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_pins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own passkeys" ON public.user_passkeys;
CREATE POLICY "Users manage own passkeys" ON public.user_passkeys
    FOR ALL USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()))
    WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users manage own pin" ON public.user_pins;
CREATE POLICY "Users manage own pin" ON public.user_pins
    FOR ALL USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()))
    WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

COMMIT;
