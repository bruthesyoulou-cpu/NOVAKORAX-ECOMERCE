-- SQL Migration: 15_legal_delivery_proof.sql
-- Module: Preuves de livraison legales, signatures electroniques, GPS et IP

-- 1. ENRICHISSEMENT DE LA TABLE deliveries
-- Ajout des colonnes requises pour le scellement juridique des signatures tactiles de clients
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS signature_gps_lat NUMERIC(9, 6);
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS signature_gps_lng NUMERIC(9, 6);
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS signature_ip TEXT;
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS signature_timestamp TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS signature_svg TEXT;

-- Ajout d'un commentaire informatif pour la documentation
COMMENT ON COLUMN public.deliveries.signature_gps_lat IS 'Latitude precise du lieu de signature tactile.';
COMMENT ON COLUMN public.deliveries.signature_gps_lng IS 'Longitude precise du lieu de signature tactile.';
COMMENT ON COLUMN public.deliveries.signature_ip IS 'Adresse IP de l’appareil de capture de la signature.';
COMMENT ON COLUMN public.deliveries.signature_timestamp IS 'Horodatage certifie du moment de la signature.';
COMMENT ON COLUMN public.deliveries.signature_svg IS 'Trace vectoriel SVG de la signature tactile capturée.';
