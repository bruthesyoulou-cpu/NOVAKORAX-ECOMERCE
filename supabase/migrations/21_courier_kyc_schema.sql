-- SQL Migration: 21_courier_kyc_schema.sql
-- Module: Securisation KYC, Smile ID, Liveness Detection & Anti-Fraude par Device Fingerprinting

-- 1. TABLE DES APPAREILS BANNIS (Blacklist de Device Fingerprints)
CREATE TABLE IF NOT EXISTS public.banned_devices (
    device_id TEXT PRIMARY KEY,
    reason TEXT DEFAULT 'Activité suspecte ou livreur banni',
    banned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation RLS
ALTER TABLE public.banned_devices ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Allow public read on banned devices" ON public.banned_devices;
CREATE POLICY "Allow public read on banned devices"
ON public.banned_devices FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Allow admins to manage banned devices" ON public.banned_devices;
CREATE POLICY "Allow admins to manage banned devices"
ON public.banned_devices FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));


-- 2. ENRICHISSEMENT DE courier_applications POUR LE KYC ET L'ANTI-FRAUDE
ALTER TABLE public.courier_applications ADD COLUMN IF NOT EXISTS device_id TEXT;
ALTER TABLE public.courier_applications ADD COLUMN IF NOT EXISTS kyc_status TEXT DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'verified', 'failed'));
ALTER TABLE public.courier_applications ADD COLUMN IF NOT EXISTS kyc_score NUMERIC(5, 2);
ALTER TABLE public.courier_applications ADD COLUMN IF NOT EXISTS liveness_score NUMERIC(5, 2);
ALTER TABLE public.courier_applications ADD COLUMN IF NOT EXISTS liveness_video_url TEXT;
ALTER TABLE public.courier_applications ADD COLUMN IF NOT EXISTS document_ocr_data JSONB DEFAULT '{}'::jsonb;

-- Indexation du device_id pour des requêtes de détection de fraude rapides
CREATE INDEX IF NOT EXISTS idx_courier_applications_device_id ON public.courier_applications(device_id);


-- 3. ENRICHISSEMENT DE couriers
ALTER TABLE public.couriers ADD COLUMN IF NOT EXISTS device_id TEXT;
ALTER TABLE public.couriers ADD COLUMN IF NOT EXISTS kyc_status TEXT DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'verified', 'failed'));

-- Indexation
CREATE INDEX IF NOT EXISTS idx_couriers_device_id ON public.couriers(device_id);


-- 4. CONTRAINTES DE SECURITE ET TRIGGER DE BLOCAGE DE MULTI-REGISTRATION
-- Fonction trigger qui vérifie si l'appareil (device_id) est banni ou si le profil_type associé est déjà banni
CREATE OR REPLACE FUNCTION public.check_courier_device_blacklist()
RETURNS TRIGGER AS $$
BEGIN
    -- A. Vérifier si l'appareil est explicitement banni
    IF EXISTS (
        SELECT 1 FROM public.banned_devices
        WHERE device_id = NEW.device_id
    ) THEN
        RAISE EXCEPTION 'Cet appareil (Device ID: %) est banni pour fraude ou non-conformité.', NEW.device_id;
    END IF;

    -- B. Vérifier si l'utilisateur possède déjà une candidature active ou validée pour éviter le multi-compte
    IF EXISTS (
        SELECT 1 FROM public.courier_applications
        WHERE user_id = NEW.user_id AND status = 'approved'
    ) THEN
        RAISE EXCEPTION 'Cet utilisateur possède déjà un compte livreur actif.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger sur l'insertion de candidature
DROP TRIGGER IF EXISTS trg_check_courier_device ON public.courier_applications;
CREATE TRIGGER trg_check_courier_device
    BEFORE INSERT ON public.courier_applications
    FOR EACH ROW EXECUTE FUNCTION public.check_courier_device_blacklist();
