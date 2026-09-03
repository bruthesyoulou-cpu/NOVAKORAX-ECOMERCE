-- ==============================================================================
-- MIGRATION 73 : GESTION DES DÉLAIS D'EXPIRATION (OWASP / FINTECH)
-- ==============================================================================

-- 1. Table des politiques de sécurité des sessions
CREATE TABLE IF NOT EXISTS public.session_security_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role TEXT UNIQUE NOT NULL, -- 'customer', 'vendor', 'courier', 'super_admin'
    inactivity_timeout_minutes INTEGER NOT NULL DEFAULT 60,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertion des délais par défaut
INSERT INTO public.session_security_policies (role, inactivity_timeout_minutes) VALUES
('customer', 60),
('vendor', 30),
('courier', 30),
('super_admin', 15)
ON CONFLICT (role) DO UPDATE SET inactivity_timeout_minutes = EXCLUDED.inactivity_timeout_minutes;

-- RLS
ALTER TABLE public.session_security_policies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lecture Publique Policies" ON public.session_security_policies FOR SELECT USING (true);
CREATE POLICY "Admin Write Policies" ON public.session_security_policies FOR ALL USING (public.check_is_admin());

-- 2. Mise à jour de la table des sessions actives pour supporter le heartbeat
ALTER TABLE public.active_user_sessions ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 3. Fonction RPC : Heartbeat de session
CREATE OR REPLACE FUNCTION public.heartbeat_session(p_session_token TEXT) RETURNS JSON AS $$
BEGIN
    UPDATE public.active_user_sessions
    SET last_active_at = NOW(), is_active = TRUE
    WHERE session_token = p_session_token;
    
    IF FOUND THEN
        RETURN json_build_object('success', true);
    ELSE
        RETURN json_build_object('success', false, 'message', 'Session introuvable');
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
