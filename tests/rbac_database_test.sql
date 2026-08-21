-- SQL Test: rbac_database_test.sql
-- Validation des regles RLS de la migration 13_rbac_roles_restrictions.sql

BEGIN;

-- 1. SEED : Creation d'un client et d'un vendeur pour le test
INSERT INTO auth.users (id, email) VALUES 
  ('aa111111-1111-1111-1111-111111111111', 'spectator@novakorax.com'),
  ('bb222222-2222-2222-2222-222222222222', 'merchant@novakorax.com')
ON CONFLICT (id) DO NOTHING;

-- Force profile types dans profiles
INSERT INTO public.profiles (id, nickname, email, profile_type) VALUES
  ('aa111111-1111-1111-1111-111111111111', 'spectateur_test', 'spectator@novakorax.com', 'client'),
  ('bb222222-2222-2222-2222-222222222222', 'vendeur_test', 'merchant@novakorax.com', 'vendeur')
ON CONFLICT (id) DO UPDATE SET profile_type = EXCLUDED.profile_type;

-- Creation d'un shop pour le vendeur
INSERT INTO public.shops (id, owner_id, name, status) VALUES
  ('ss111111-1111-1111-1111-111111111111', 'bb222222-2222-2222-2222-222222222222', 'Boutique Test Vendeur', 'active')
ON CONFLICT (id) DO NOTHING;

COMMIT;

-- =========================================================================
-- SCENARIO A: TEST RESTRICTIONS CLIENT SPECTATEUR (aa111111-...)
-- =========================================================================
BEGIN;

-- Simuler la session du client spectateur
SET LOCAL request.jwt.claims = '{"sub": "aa111111-1111-1111-1111-111111111111"}';

-- 1. Tentative d'insertion d'un produit dans la boutique du vendeur
-- ATTENDU : ERREUR (echec RLS)
SAVEPOINT sp_product_insert;
INSERT INTO public.products (shop_id, name, price, stock, status)
VALUES ('ss111111-1111-1111-1111-111111111111', 'Produit Illegitime', 15000, 5, 'published');

SELECT 'TEST FAILED: Un client spectateur a pu inserer un produit !' AS verdict;
ROLLBACK TO SAVEPOINT sp_product_insert;

-- 2. Tentative d'insertion d'un Reel
-- ATTENDU : ERREUR (echec RLS)
SAVEPOINT sp_reel_insert;
INSERT INTO public.media_reels (user_id, title, video_url)
VALUES ('aa111111-1111-1111-1111-111111111111', 'Reel spectateur', 'https://video.mp4');

SELECT 'TEST FAILED: Un client spectateur a pu publier un Reel !' AS verdict;
ROLLBACK TO SAVEPOINT sp_reel_insert;

-- 3. Tentative de creation de Live Stream
-- ATTENDU : ERREUR (echec RLS)
SAVEPOINT sp_live_insert;
INSERT INTO public.live_streams (user_id, title, status)
VALUES ('aa111111-1111-1111-1111-111111111111', 'Live spectateur', 'live');

SELECT 'TEST FAILED: Un client spectateur a pu demarrer un Live Stream !' AS verdict;
ROLLBACK TO SAVEPOINT sp_live_insert;

-- Verification de la fonction is_vendor pour le client
SELECT 
  CASE WHEN NOT public.is_vendor('aa111111-1111-1111-1111-111111111111') THEN 'PASS: public.is_vendor retourne false pour le client.'
  ELSE 'FAIL: public.is_vendor retourne true pour le client !'
  END AS check_is_vendor_client;

ROLLBACK;

-- =========================================================================
-- SCENARIO B: TEST AUTORISATIONS VENDEUR CERTIFIE (bb222222-...)
-- =========================================================================
BEGIN;

-- Simuler la session du vendeur
SET LOCAL request.jwt.claims = '{"sub": "bb222222-2222-2222-2222-222222222222"}';

-- 1. Insertion d'un produit dans sa boutique
-- ATTENDU : SUCCES
INSERT INTO public.products (shop_id, name, price, stock, status)
VALUES ('ss111111-1111-1111-1111-111111111111', 'Produit Legitime Vendeur', 15000, 5, 'published');

-- 2. Publication d'un Reel
-- ATTENDU : SUCCES
INSERT INTO public.media_reels (user_id, title, video_url)
VALUES ('bb222222-2222-2222-2222-222222222222', 'Mon premier Reel Vendeur', 'https://video-vendor.mp4');

-- 3. Creation d'un Live Stream
-- ATTENDU : SUCCES
INSERT INTO public.live_streams (user_id, title, status)
VALUES ('bb222222-2222-2222-2222-222222222222', 'Live Vendeur Officiel', 'live');

-- Verification de la fonction is_vendor pour le vendeur
SELECT 
  CASE WHEN public.is_vendor('bb222222-2222-2222-2222-222222222222') THEN 'PASS: public.is_vendor retourne true pour le vendeur.'
  ELSE 'FAIL: public.is_vendor retourne false pour le vendeur !'
  END AS check_is_vendor_merchant;

ROLLBACK;
