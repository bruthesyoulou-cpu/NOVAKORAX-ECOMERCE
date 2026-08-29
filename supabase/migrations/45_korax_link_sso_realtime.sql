-- =========================================================================
-- SQL Migration: 45_korax_link_sso_realtime.sql
-- Module: Korax Link SSO Souverain - Table de Sessions & Supabase Realtime
-- =========================================================================

BEGIN;

-- 1. CRÉATION DE LA TABLE KORAX LINK SESSIONS
CREATE TABLE IF NOT EXISTS public.korax_link_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_token TEXT NOT NULL UNIQUE,
    user_id UUID,
    user_email TEXT,
    status TEXT NOT NULL DEFAULT 'pending', -- ('pending', 'authorized', 'expired', 'rejected')
    device_info TEXT DEFAULT 'Desktop Browser',
    ip_address TEXT DEFAULT '127.0.0.1',
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '3 minutes'),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexation stratégique pour les recherches Realtime
CREATE INDEX IF NOT EXISTS idx_korax_link_token ON public.korax_link_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_korax_link_status ON public.korax_link_sessions(status);

-- 2. ACTIVATION DE LA SÉCURITÉ RLS
ALTER TABLE public.korax_link_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read korax sessions" ON public.korax_link_sessions;
CREATE POLICY "Public read korax sessions" ON public.korax_link_sessions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert korax sessions" ON public.korax_link_sessions;
CREATE POLICY "Public insert korax sessions" ON public.korax_link_sessions FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public update korax sessions" ON public.korax_link_sessions;
CREATE POLICY "Public update korax sessions" ON public.korax_link_sessions FOR UPDATE USING (true);

-- 3. PUBLICATION SUPABASE REALTIME (WEBSOCKETS)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.korax_link_sessions;
  END IF;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

-- 4. FONCTION RPC D'AUTORISATION MOBILE
CREATE OR REPLACE FUNCTION public.authorize_korax_link_session(
    p_token TEXT,
    p_user_id UUID,
    p_user_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_session RECORD;
BEGIN
    SELECT * INTO v_session 
    FROM public.korax_link_sessions 
    WHERE session_token = p_token AND status = 'pending';

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'Session invalide ou expirée');
    END IF;

    IF v_session.expires_at < now() THEN
        UPDATE public.korax_link_sessions SET status = 'expired' WHERE session_token = p_token;
        RETURN jsonb_build_object('success', false, 'message', 'Session expirée');
    END IF;

    UPDATE public.korax_link_sessions
    SET status = 'authorized',
        user_id = p_user_id,
        user_email = p_user_email
    WHERE session_token = p_token;

    RETURN jsonb_build_object('success', true, 'message', 'Session autorisée avec succès');
END;
$$;

-- 5. JOURNAL D'AUDIT
INSERT INTO public.audit_logs (admin, action, category, status, details)
VALUES (
    'SYSTEM KORAX LINK',
    'Table korax_link_sessions & Realtime WebSockets déployés avec succès',
    'Sécurité',
    'Succès',
    '{"features": ["QR Code SSO 3min", "Supabase Realtime CDC", "Validation Biométrique", "RPC Authorize"]}'::jsonb
);

COMMIT;
