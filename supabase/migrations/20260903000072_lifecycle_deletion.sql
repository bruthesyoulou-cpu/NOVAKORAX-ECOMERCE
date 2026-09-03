-- ==============================================================================
-- MIGRATION 72 : GOUVERNANCE & DROIT À L'OUBLI (SUPPRESSION ET SUSPENSION COMPTES)
-- ==============================================================================

-- 1. Ajout des statuts manquants dans profiles (si ce n'est pas déjà un enum)
-- On s'assure que la colonne status gère 'active', 'suspended', 'deleted'.

-- 2. Création de la table des sondages de sortie
CREATE TABLE IF NOT EXISTS public.account_deletion_surveys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL, -- Nullable pour anonymisation parfaite
    reason TEXT NOT NULL,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS sur les sondages (Lecture Admin uniquement, Insertion via RPC)
ALTER TABLE public.account_deletion_surveys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin peut lire les sondages"
    ON public.account_deletion_surveys
    FOR SELECT
    USING (public.check_is_admin());

-- 3. Fonction RPC : Suppression volontaire (Client)
CREATE OR REPLACE FUNCTION public.client_self_delete_account(
    p_departure_reason TEXT,
    p_feedback_text TEXT
) RETURNS JSON AS $$
DECLARE
    v_user_id UUID;
BEGIN
    v_user_id := auth.uid();
    
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Non authentifié';
    END IF;

    -- A. Enregistrer le sondage
    INSERT INTO public.account_deletion_surveys (user_id, reason, feedback)
    VALUES (v_user_id, p_departure_reason, p_feedback_text);

    -- B. Anonymiser le profil et changer le statut
    UPDATE public.profiles
    SET 
        status = 'deleted',
        full_name = 'Anonyme (Droit à l''Oubli)',
        avatar_url = NULL,
        phone = NULL,
        pin_code_hash = NULL,
        korax_karma_points = 0
    WHERE id = v_user_id;

    -- C. Révoquer les sessions
    DELETE FROM public.active_user_sessions WHERE user_id = v_user_id;

    RETURN json_build_object('success', true, 'message', 'Compte anonymisé et supprimé');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Fonction RPC : Suspension Forcée (Admin)
CREATE OR REPLACE FUNCTION public.admin_suspend_user_account(
    p_target_user_id UUID,
    p_reason TEXT,
    p_admin_id UUID
) RETURNS JSON AS $$
BEGIN
    IF NOT public.check_is_admin() THEN
        RAISE EXCEPTION 'Accès refusé : Admin requis';
    END IF;

    -- A. Marquer comme suspendu
    UPDATE public.profiles
    SET 
        status = 'suspended',
        updated_at = NOW()
    WHERE id = p_target_user_id;

    -- B. Purge des sessions actives
    DELETE FROM public.active_user_sessions WHERE user_id = p_target_user_id;

    -- C. Historiser la raison (Optionnel, dans une table de logs si existante)
    -- INSERT INTO public.admin_action_logs ...

    RETURN json_build_object('success', true, 'message', 'Compte suspendu');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
