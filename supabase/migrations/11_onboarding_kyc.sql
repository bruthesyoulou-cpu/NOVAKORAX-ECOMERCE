-- SQL Migration: 11_onboarding_kyc.sql
-- Module: Inscription & Onboarding Multi-Rôles (Client, Vendeur, Livreur) avec KYC & validation 48h

-- 1. ADAPTATION DU TYPE DE PROFIL DANS profiles
-- Supprimer la contrainte de type précédente si elle existe
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_profile_type_check;

-- Ajouter la nouvelle contrainte incluant 'coursier' (livreur)
ALTER TABLE public.profiles ADD CONSTRAINT profiles_profile_type_check 
    CHECK (profile_type IN ('client', 'vendeur', 'coursier'));

-- =========================================================================
-- 2. TABLE: vendor_applications
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.vendor_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    shop_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    physical_address TEXT NOT NULL,
    description TEXT,
    subscription_plan TEXT NOT NULL DEFAULT 'basic' CHECK (subscription_plan IN ('free', 'basic', 'pro', 'premium', 'vip')),
    kyc_document_id_url TEXT NOT NULL, -- Pièce d'identité
    kyc_document_kbis_url TEXT NOT NULL, -- KBIS de l'entreprise
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    rejection_comment TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS pour vendor_applications
ALTER TABLE public.vendor_applications ENABLE ROW LEVEL SECURITY;

-- Politiques de sécurité
CREATE POLICY "Users can view their own vendor applications"
ON public.vendor_applications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own vendor applications"
ON public.vendor_applications FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view and update all vendor applications"
ON public.vendor_applications FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_vendor_applications_user_id ON public.vendor_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_status ON public.vendor_applications(status);

-- =========================================================================
-- 3. TABLE: courier_applications
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.courier_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('velo', 'scooter', 'voiture', 'autre')),
    vehicle_plate TEXT,
    delivery_zone TEXT NOT NULL,
    kyc_document_id_url TEXT NOT NULL, -- Pièce d'identité
    kyc_document_license_url TEXT, -- Permis de conduire (requis si véhicule motorisé)
    kyc_document_insurance_url TEXT, -- Assurance (requise si véhicule motorisé)
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    rejection_comment TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS pour courier_applications
ALTER TABLE public.courier_applications ENABLE ROW LEVEL SECURITY;

-- Politiques de sécurité
CREATE POLICY "Users can view their own courier applications"
ON public.courier_applications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own courier applications"
ON public.courier_applications FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view and update all courier applications"
ON public.courier_applications FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_courier_applications_user_id ON public.courier_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_courier_applications_status ON public.courier_applications(status);

-- =========================================================================
-- 4. FONCTIONS ET DÉCLENCHEURS DE VALIDATION AUTOMATIQUE
-- =========================================================================

-- Trigger pour la mise à jour automatique des dates de traitement & création automatique du Shop lors de l'approbation d'un Vendeur
CREATE OR REPLACE FUNCTION public.handle_vendor_application_approval()
RETURNS TRIGGER AS $$
BEGIN
    -- Si la candidature est approuvée
    IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
        -- 1. Mettre à jour le type de profil
        UPDATE public.profiles
        SET profile_type = 'vendeur'
        WHERE id = NEW.user_id;

        -- 2. Créer automatiquement la boutique du vendeur
        INSERT INTO public.shops (
            owner_id,
            name,
            status,
            contact_email,
            phone,
            description,
            subscription_plan,
            physical_address
        ) VALUES (
            NEW.user_id,
            NEW.shop_name,
            'active',
            NEW.contact_email,
            NEW.contact_phone,
            NEW.description,
            NEW.subscription_plan,
            NEW.physical_address
        )
        ON CONFLICT (id) DO NOTHING; -- shops n'a pas de contrainte unique sur owner_id d'après sa structure de base, mais s'il en a une, cela évite les crashs
        
        NEW.processed_at = timezone('utc'::text, now());
        
    ELSIF NEW.status = 'rejected' AND (OLD.status IS NULL OR OLD.status != 'rejected') THEN
        NEW.processed_at = timezone('utc'::text, now());
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger pour la mise à jour automatique des dates de traitement & création automatique du Courier lors de l'approbation d'un Coursier
CREATE OR REPLACE FUNCTION public.handle_courier_application_approval()
RETURNS TRIGGER AS $$
BEGIN
    -- Si la candidature est approuvée
    IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
        -- 1. Mettre à jour le type de profil
        UPDATE public.profiles
        SET profile_type = 'coursier'
        WHERE id = NEW.user_id;

        -- 2. Créer automatiquement l'entité Courier
        INSERT INTO public.couriers (
            profile_id,
            name,
            phone,
            status,
            rating,
            total_deliveries,
            badge
        ) VALUES (
            NEW.user_id,
            NEW.full_name,
            NEW.contact_phone,
            'offline',
            5.00,
            0,
            'Standard'
        )
        ON CONFLICT (profile_id) DO UPDATE
        SET name = EXCLUDED.name,
            phone = EXCLUDED.phone;

        NEW.processed_at = timezone('utc'::text, now());
        
    ELSIF NEW.status = 'rejected' AND (OLD.status IS NULL OR OLD.status != 'rejected') THEN
        NEW.processed_at = timezone('utc'::text, now());
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enregistrer les déclencheurs
CREATE OR REPLACE TRIGGER on_vendor_application_approved
    BEFORE UPDATE ON public.vendor_applications
    FOR EACH ROW EXECUTE FUNCTION public.handle_vendor_application_approval();

CREATE OR REPLACE TRIGGER on_courier_application_approved
    BEFORE UPDATE ON public.courier_applications
    FOR EACH ROW EXECUTE FUNCTION public.handle_courier_application_approval();

-- Mettre à jour le timestamp de modification générale
CREATE TRIGGER set_vendor_applications_timestamp
    BEFORE UPDATE ON public.vendor_applications
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

CREATE TRIGGER set_courier_applications_timestamp
    BEFORE UPDATE ON public.courier_applications
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
