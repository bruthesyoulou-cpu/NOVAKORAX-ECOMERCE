-- SQL Migration: 35_delivery_secret_pin.sql
-- Module: Code de validation de livraison sécurisé (OTP)

ALTER TABLE public.deliveries 
ADD COLUMN IF NOT EXISTS delivery_secret_pin TEXT DEFAULT '849201';

-- Ajout d'un commentaire pour documenter la colonne
COMMENT ON COLUMN public.deliveries.delivery_secret_pin IS 'Code secret OTP à 6 chiffres transmis au client pour valider manuellement la livraison.';
