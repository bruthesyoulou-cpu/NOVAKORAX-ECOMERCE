-- =========================================================================
-- SQL MIGRATION: 07_innovations_features_schema.sql
-- ARCHITECTE BASE DE DONNÉES PRINCIPAL & LEAD DBA (NOVAKORAX & FONDATION FHT)
--
-- MODULE : SCHÉMAS & RLS POUR LES 6 INNOVATIONS HAUT STANDING :
-- 1. Passeport Numérique NFC & Revente Seconde Main
-- 2. Achat Groupé Dégressif (Group Buying)
-- 3. Launchpad & Vote par Karma (Précommandes 3D)
-- 4. Raffles Anti-Bots & Mystery Boxes (VRF Cryptographique)
-- 5. Tontine Digitale & Smart Split Mobile Money (Wave / Orange Money)
-- =========================================================================

BEGIN;

-- 0. VÉRIFICATION DES EXTENSIONS, PROFILES ET SESSIONS DE PANIER
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Table des sessions de panier collaboratif (si non existante)
CREATE TABLE IF NOT EXISTS public.collaborative_cart_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_code TEXT UNIQUE NOT NULL,
    host_user_id UUID,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'locked', 'ordered', 'expired')),
    total_amount NUMERIC(12, 2) DEFAULT 0,
    fht_roundup_amount NUMERIC(12, 2) DEFAULT 0,
    expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '24 hours'),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.collaborative_cart_sessions ENABLE ROW LEVEL SECURITY;

-- Fonction d'aide pour vérification du rôle administrateur
CREATE OR REPLACE FUNCTION public.check_is_admin(user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.profiles 
        WHERE id = user_id AND role IN ('admin', 'super_admin')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;


-- =========================================================================
-- 1. INNOVATION 1 : PASSEPORT NUMÉRIQUE NFC & REVENTE SECONDE MAIN
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.nfc_digital_passports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    serial_number TEXT NOT NULL UNIQUE,
    nfc_tag_uid TEXT NOT NULL UNIQUE,
    current_owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    blockchain_block_hash TEXT,
    is_listed_for_resale BOOLEAN DEFAULT false,
    resale_price NUMERIC(12, 2) DEFAULT 0 CHECK (resale_price >= 0),
    resale_royalty_percentage NUMERIC(5, 2) DEFAULT 3.00 CHECK (resale_royalty_percentage >= 0),
    authenticity_certificate_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.nfc_digital_passports ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_nfc_passports_owner ON public.nfc_digital_passports(current_owner_id);
CREATE INDEX IF NOT EXISTS idx_nfc_passports_tag_uid ON public.nfc_digital_passports(nfc_tag_uid);
CREATE INDEX IF NOT EXISTS idx_nfc_passports_resale ON public.nfc_digital_passports(is_listed_for_resale);

-- RLS: Tout le monde peut voir les articles listés en revente, chaque propriétaire voit ses passeports
DO $$ BEGIN
    CREATE POLICY "Public read for resale passports" ON public.nfc_digital_passports
    FOR SELECT USING (is_listed_for_resale = true OR auth.uid() = current_owner_id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Owners update own passports" ON public.nfc_digital_passports
    FOR UPDATE USING (auth.uid() = current_owner_id OR public.check_is_admin(auth.uid()))
    WITH CHECK (auth.uid() = current_owner_id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 2. INNOVATION 2 : ACHAT GROUPÉ DÉGRESSIF (GROUP BUYING)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.group_buying_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_session_id UUID REFERENCES public.collaborative_cart_sessions(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    target_members_count INTEGER NOT NULL DEFAULT 5 CHECK (target_members_count > 0),
    current_members_count INTEGER NOT NULL DEFAULT 1 CHECK (current_members_count >= 0),
    discount_percentage NUMERIC(5, 2) NOT NULL DEFAULT 15.00 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
    fht_bonus_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 2.00 CHECK (fht_bonus_multiplier >= 1.0),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.group_buying_sessions ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_group_buying_cart ON public.group_buying_sessions(cart_session_id);
CREATE INDEX IF NOT EXISTS idx_group_buying_status ON public.group_buying_sessions(status);

DO $$ BEGIN
    CREATE POLICY "Public read group buying sessions" ON public.group_buying_sessions
    FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Admin & Hosts manage group buying" ON public.group_buying_sessions
    FOR ALL USING (auth.role() = 'authenticated');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 3. INNOVATION 3 : LAUNCHPAD & VOTE PAR KARMA (PRÉCOMMANDES 3D)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.launchpad_prototypes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    ar_model_url TEXT,
    image_url TEXT,
    preorder_target INTEGER NOT NULL DEFAULT 50 CHECK (preorder_target > 0),
    current_preorders_count INTEGER NOT NULL DEFAULT 0 CHECK (current_preorders_count >= 0),
    karma_votes_count NUMERIC NOT NULL DEFAULT 0 CHECK (karma_votes_count >= 0),
    unit_price_fcfa NUMERIC(12, 2) NOT NULL CHECK (unit_price_fcfa >= 0),
    status TEXT NOT NULL DEFAULT 'voting' CHECK (status IN ('voting', 'funded', 'in_production', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.launchpad_prototypes ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_launchpad_vendor ON public.launchpad_prototypes(vendor_id);
CREATE INDEX IF NOT EXISTS idx_launchpad_status ON public.launchpad_prototypes(status);

CREATE TABLE IF NOT EXISTS public.launchpad_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prototype_id UUID NOT NULL REFERENCES public.launchpad_prototypes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    karma_points_spent NUMERIC NOT NULL CHECK (karma_points_spent > 0),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    UNIQUE (prototype_id, user_id)
);

ALTER TABLE public.launchpad_votes ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_launchpad_votes_user ON public.launchpad_votes(user_id);
CREATE INDEX IF NOT EXISTS idx_launchpad_votes_proto ON public.launchpad_votes(prototype_id);

DO $$ BEGIN
    CREATE POLICY "Public read launchpad prototypes" ON public.launchpad_prototypes FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Vendors manage own prototypes" ON public.launchpad_prototypes
    FOR ALL USING (auth.uid() = vendor_id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users read their own votes" ON public.launchpad_votes
    FOR SELECT USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users insert their own votes" ON public.launchpad_votes
    FOR INSERT WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 4. INNOVATION 4 : RAFFLES ANTI-BOTS & MYSTERY BOXES (VRF)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.raffle_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    min_korax_score NUMERIC NOT NULL DEFAULT 600 CHECK (min_korax_score >= 0),
    ticket_price_fcfa NUMERIC(12, 2) DEFAULT 0 CHECK (ticket_price_fcfa >= 0),
    total_tickets INTEGER NOT NULL DEFAULT 100 CHECK (total_tickets > 0),
    claimed_tickets INTEGER NOT NULL DEFAULT 0 CHECK (claimed_tickets >= 0),
    winner_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    vrf_seed TEXT,
    draw_timestamp TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'drawn', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.raffle_events ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_raffle_events_status ON public.raffle_events(status);
CREATE INDEX IF NOT EXISTS idx_raffle_events_draw_time ON public.raffle_events(draw_timestamp);

CREATE TABLE IF NOT EXISTS public.raffle_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    raffle_id UUID NOT NULL REFERENCES public.raffle_events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    ticket_hash TEXT NOT NULL UNIQUE,
    entry_number INTEGER NOT NULL,
    is_winner BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    UNIQUE (raffle_id, user_id)
);

ALTER TABLE public.raffle_entries ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_raffle_entries_raffle ON public.raffle_entries(raffle_id);
CREATE INDEX IF NOT EXISTS idx_raffle_entries_user ON public.raffle_entries(user_id);

DO $$ BEGIN
    CREATE POLICY "Public read raffle events" ON public.raffle_events FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Admins manage raffle events" ON public.raffle_events
    FOR ALL USING (public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users read own raffle entries" ON public.raffle_entries
    FOR SELECT USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users enter raffles" ON public.raffle_entries
    FOR INSERT WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 5. INNOVATION 5 : TONTINE DIGITALE & SMART SPLIT MOBILE MONEY
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.tontine_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_session_id UUID REFERENCES public.collaborative_cart_sessions(id) ON DELETE CASCADE,
    creator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    target_amount_fcfa NUMERIC(12, 2) NOT NULL CHECK (target_amount_fcfa > 0),
    collected_amount_fcfa NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (collected_amount_fcfa >= 0),
    status TEXT NOT NULL DEFAULT 'collecting' CHECK (status IN ('collecting', 'escrow_locked', 'released', 'refunded')),
    fht_micro_donation NUMERIC(12, 2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.tontine_pools ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_tontine_pools_cart ON public.tontine_pools(cart_session_id);
CREATE INDEX IF NOT EXISTS idx_tontine_pools_status ON public.tontine_pools(status);

CREATE TABLE IF NOT EXISTS public.tontine_contributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tontine_id UUID NOT NULL REFERENCES public.tontine_pools(id) ON DELETE CASCADE,
    contributor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    contributor_name TEXT NOT NULL,
    amount_fcfa NUMERIC(12, 2) NOT NULL CHECK (amount_fcfa > 0),
    payment_gateway TEXT NOT NULL CHECK (payment_gateway IN ('wave', 'orange_money', 'free_money', 'card', 'crypto')),
    transaction_reference TEXT UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.tontine_contributions ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_tontine_contrib_pool ON public.tontine_contributions(tontine_id);
CREATE INDEX IF NOT EXISTS idx_tontine_contrib_user ON public.tontine_contributions(contributor_id);

DO $$ BEGIN
    CREATE POLICY "Public read tontine pools" ON public.tontine_pools FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users read own tontine contributions" ON public.tontine_contributions
    FOR SELECT USING (auth.uid() = contributor_id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users create tontine contributions" ON public.tontine_contributions
    FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 6. PROCÉDURES TRANSACTIONNELLES ATOMIQUES POUR LES INNOVATIONS
-- =========================================================================

-- 6.1. Vote par Karma Atomique pour le Launchpad
CREATE OR REPLACE FUNCTION public.vote_launchpad_prototype(
    p_prototype_id UUID,
    p_karma_points NUMERIC,
    p_user_id UUID DEFAULT auth.uid()
)
RETURNS JSONB AS $$
#variable_conflict use_variable
DECLARE
    v_user_karma NUMERIC;
    v_new_votes NUMERIC;
BEGIN
    -- 1. Vérification du solde Karma de l'utilisateur
    SELECT prof.karma_points INTO v_user_karma
    FROM public.profiles AS prof
    WHERE prof.id = p_user_id
    FOR UPDATE;

    IF v_user_karma IS NULL OR v_user_karma < p_karma_points THEN
        RETURN jsonb_build_object('success', false, 'message', 'Points Karma insuffisants.');
    END IF;

    -- 2. Débit des points Karma
    UPDATE public.profiles AS prof
    SET karma_points = prof.karma_points - p_karma_points
    WHERE prof.id = p_user_id;

    -- 3. Enregistrement du vote
    INSERT INTO public.launchpad_votes (
        prototype_id,
        user_id,
        karma_points_spent
    ) VALUES (
        p_prototype_id,
        p_user_id,
        p_karma_points
    )
    ON CONFLICT (prototype_id, user_id) DO UPDATE SET
        karma_points_spent = launchpad_votes.karma_points_spent + EXCLUDED.karma_points_spent;

    -- 4. Incrémentation atomique du prototype
    UPDATE public.launchpad_prototypes AS proto
    SET karma_votes_count = proto.karma_votes_count + p_karma_points
    WHERE proto.id = p_prototype_id
    RETURNING proto.karma_votes_count INTO v_new_votes;

    RETURN jsonb_build_object(
        'success', true, 
        'message', 'Vote validé avec succès.', 
        'total_votes', v_new_votes
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6.2. Contribution Atomique Tontine Mobile Money
CREATE OR REPLACE FUNCTION public.contribute_to_tontine(
    p_tontine_id UUID,
    p_amount_fcfa NUMERIC,
    p_payment_gateway TEXT,
    p_contributor_name TEXT,
    p_tx_ref TEXT DEFAULT NULL,
    p_user_id UUID DEFAULT auth.uid()
)
RETURNS JSONB AS $$
#variable_conflict use_variable
DECLARE
    v_target NUMERIC;
    v_collected NUMERIC;
    v_new_collected NUMERIC;
    v_contrib_id UUID;
BEGIN
    -- 1. Verrouillage du pool de tontine
    SELECT pool.target_amount_fcfa, pool.collected_amount_fcfa 
    INTO v_target, v_collected
    FROM public.tontine_pools AS pool
    WHERE pool.id = p_tontine_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'Cagnotte tontine introuvable.');
    END IF;

    -- 2. Insertion de la contribution
    INSERT INTO public.tontine_contributions (
        tontine_id,
        contributor_id,
        contributor_name,
        amount_fcfa,
        payment_gateway,
        transaction_reference,
        status
    ) VALUES (
        p_tontine_id,
        p_user_id,
        p_contributor_name,
        p_amount_fcfa,
        p_payment_gateway,
        COALESCE(p_tx_ref, 'TX-' || floor(random()*1000000)::TEXT),
        'completed'
    ) RETURNING tontine_contributions.id INTO v_contrib_id;

    -- 3. Mise à jour atomique du total collecté
    v_new_collected := v_collected + p_amount_fcfa;
    
    UPDATE public.tontine_pools AS pool
    SET 
        collected_amount_fcfa = v_new_collected,
        status = CASE WHEN v_new_collected >= v_target THEN 'escrow_locked' ELSE 'collecting' END,
        updated_at = now()
    WHERE pool.id = p_tontine_id;

    RETURN jsonb_build_object(
        'success', true, 
        'message', 'Contribution enregistrée avec succès.',
        'collected_amount', v_new_collected,
        'target_reached', (v_new_collected >= v_target)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
