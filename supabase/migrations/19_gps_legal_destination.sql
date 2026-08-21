-- SQL Migration: 19_gps_legal_destination.sql
-- Module: Destination GPS pour la validation légale de livraison à 100 mètres

ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS destination_gps_lat NUMERIC(9, 6);
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS destination_gps_lng NUMERIC(9, 6);

COMMENT ON COLUMN public.deliveries.destination_gps_lat IS 'Latitude cible de destination pour calcul de distance legale.';
COMMENT ON COLUMN public.deliveries.destination_gps_lng IS 'Longitude cible de destination pour calcul de distance legale.';

-- Seeding de coordonnées de test pour les livraisons à Dakar
UPDATE public.deliveries 
SET 
  destination_gps_lat = 14.6937, 
  destination_gps_lng = -17.4479 
WHERE destination_gps_lat IS NULL;
