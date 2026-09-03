-- ==============================================================================
-- MIGRATION 74 : CONFORMITÉ JURIDIQUE (CDP & RGPD)
-- ==============================================================================

-- 1. Création de la table de traçabilité des consentements
CREATE TABLE IF NOT EXISTS public.user_legal_consents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    accepted_terms_version TEXT NOT NULL,
    accepted_privacy_version TEXT NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    consented_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS
ALTER TABLE public.user_legal_consents ENABLE ROW LEVEL SECURITY;

-- Les utilisateurs peuvent lire uniquement leurs propres consentements
CREATE POLICY "Utilisateur lit ses consentements"
    ON public.user_legal_consents
    FOR SELECT
    USING (auth.uid() = user_id);

-- Seul le système (ou une RPC sécurisée) insère les consentements
CREATE POLICY "Utilisateur insère son consentement"
    ON public.user_legal_consents
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Les Admins peuvent tout lire pour les audits
CREATE POLICY "Admin lit tout"
    ON public.user_legal_consents
    FOR SELECT
    USING (public.check_is_admin());
