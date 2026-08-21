-- SQL Test: onboarding_access_test.sql
-- Module de test de validation et verrous d'accès multi-rôles

-- Début de la transaction de test
BEGIN;

-- 1. Simulation d'un profil utilisateur client pour le test
INSERT INTO auth.users (id, email, raw_user_meta_data)
VALUES 
    ('00000000-0000-0000-0000-000000000001', 'test.user@novakorax.com', '{"nickname": "TestUser", "first_name": "Test", "last_name": "User"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Le trigger handle_new_user_profile a normalement créé le profile. Vérifions ou insérons-le directement si besoin.
INSERT INTO public.profiles (id, nickname, email, profile_type)
VALUES ('00000000-0000-0000-0000-000000000001', 'TestUser', 'test.user@novakorax.com', 'client')
ON CONFLICT (id) DO UPDATE SET profile_type = 'client';

-- 2. Création d'une candidature vendeur avec statut 'pending'
INSERT INTO public.vendor_applications (
    id,
    user_id,
    company_name,
    shop_name,
    contact_phone,
    contact_email,
    physical_address,
    description,
    subscription_plan,
    kyc_document_id_url,
    kyc_document_kbis_url,
    status
) VALUES (
    '11111111-1111-1111-1111-111111111111',
    '00000000-0000-0000-0000-000000000001',
    'Streetwear SARL',
    'Streetwear Deluxe',
    '+33600000000',
    'merchant@streetwear.com',
    '10 Rue de la Mode, Paris',
    'Boutique de vêtements haut de gamme',
    'pro',
    'http://supabase.com/id.pdf',
    'http://supabase.com/kbis.pdf',
    'pending'
);

-- TEST 1 : Vérifier que le type de profil est toujours 'client' et qu'aucun Shop n'a été créé
SELECT 
    CASE 
        WHEN profile_type = 'client' THEN 'PASS: Le profil est resté client pendant que la candidature est en attente.'
        ELSE 'FAIL: Le profil a été promu sans approbation !'
    END AS test_1_profile_type
FROM public.profiles 
WHERE id = '00000000-0000-0000-0000-000000000001';

SELECT 
    CASE 
        WHEN NOT EXISTS (SELECT 1 FROM public.shops WHERE owner_id = '00000000-0000-0000-0000-000000000001') THEN 'PASS: Aucun Shop n''a été créé pour la candidature en attente.'
        ELSE 'FAIL: Une boutique a été créée sans approbation !'
    END AS test_1_shop_creation;

-- 3. Transition de la candidature à 'rejected'
UPDATE public.vendor_applications
SET status = 'rejected', rejection_comment = 'KBIS non valide ou manquant.'
WHERE id = '11111111-1111-1111-1111-111111111111';

-- TEST 2 : Vérifier que le type de profil est toujours 'client' après un rejet et que processed_at est défini
SELECT 
    CASE 
        WHEN profile_type = 'client' THEN 'PASS: Le profil reste client après le rejet.'
        ELSE 'FAIL: Le profil a été promu pour une candidature rejetée !'
    END AS test_2_profile_type
FROM public.profiles 
WHERE id = '00000000-0000-0000-0000-000000000001';

SELECT 
    CASE 
        WHEN processed_at IS NOT NULL THEN 'PASS: processed_at a été correctement mis à jour suite au rejet.'
        ELSE 'FAIL: processed_at est NULL.'
    END AS test_2_processed_at
FROM public.vendor_applications
WHERE id = '11111111-1111-1111-1111-111111111111';

-- 4. Transition de la candidature à 'approved'
UPDATE public.vendor_applications
SET status = 'approved'
WHERE id = '11111111-1111-1111-1111-111111111111';

-- TEST 3 : Vérifier que la transition a fonctionné (profil promu à 'vendeur' et Shop créé automatiquement)
SELECT 
    CASE 
        WHEN profile_type = 'vendeur' THEN 'PASS: Le profil a été correctement promu à vendeur.'
        ELSE 'FAIL: Le profil n''a pas été promu à vendeur suite à l''approbation.'
    END AS test_3_profile_type
FROM public.profiles 
WHERE id = '00000000-0000-0000-0000-000000000001';

SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM public.shops WHERE owner_id = '00000000-0000-0000-0000-000000000001') THEN 'PASS: Le Shop a été créé automatiquement après approbation.'
        ELSE 'FAIL: Le Shop n''a pas été créé.'
    END AS test_3_shop_creation;

-- Annuler la transaction pour ne pas polluer la base de données
ROLLBACK;
