-- MIGRATION 75 : Advanced Security Hub & Multi-Channel Authentication
-- Description: Creates tables for API Keys, Passkeys, Device Permissions, and Session Revocation RPC.

-- 1. Table des clés API (user_api_keys)
CREATE TABLE IF NOT EXISTS public.user_api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    token_hash TEXT NOT NULL,
    scopes TEXT[] DEFAULT '{"read"}',
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.user_api_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own API keys" 
    ON public.user_api_keys FOR ALL USING (auth.uid() = user_id);

-- 2. Table des Passkeys (WebAuthn / Biométrie)
CREATE TABLE IF NOT EXISTS public.user_passkeys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    credential_id TEXT NOT NULL UNIQUE,
    public_key TEXT NOT NULL,
    device_name TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.user_passkeys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own passkeys" 
    ON public.user_passkeys FOR ALL USING (auth.uid() = user_id);

-- 3. Mise à jour de user_device_preferences
ALTER TABLE public.user_device_preferences
    ADD COLUMN IF NOT EXISTS camera_allowed BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS location_allowed BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS mic_allowed BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS notifications_allowed BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS accent_color TEXT DEFAULT '#00E5FF',
    ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'fr';

-- 4. active_user_sessions
CREATE TABLE IF NOT EXISTS public.active_user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_token TEXT NOT NULL UNIQUE,
    device_info TEXT,
    ip_address TEXT,
    is_active BOOLEAN DEFAULT true,
    last_seen_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.active_user_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can see their own sessions" 
    ON public.active_user_sessions FOR ALL USING (auth.uid() = user_id);

-- 5. RPC de révocation
CREATE OR REPLACE FUNCTION public.revoke_other_sessions(p_current_session_token TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.active_user_sessions
    SET is_active = false
    WHERE user_id = auth.uid()
      AND session_token != p_current_session_token;
END;
$$;

-- 6. Table pour les enquêtes de suppression
CREATE TABLE IF NOT EXISTS public.account_deletion_surveys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    reason TEXT NOT NULL,
    feedback TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.account_deletion_surveys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert their own surveys before deletion" 
    ON public.account_deletion_surveys FOR INSERT WITH CHECK (auth.uid() = user_id);
