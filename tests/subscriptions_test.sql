-- SQL Test: subscriptions_test.sql
-- Validation du moteur d'abonnements et de la retrocession automatique a la Fondation FHT

BEGIN;

-- 1. SEED : Creation d'un vendeur test et de sa boutique
INSERT INTO auth.users (id, email) VALUES 
  ('cc333333-3333-3333-3333-333333333333', 'sub_merchant@novakorax.com')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, nickname, email, profile_type) VALUES
  ('cc333333-3333-3333-3333-333333333333', 'vendeur_sub_test', 'sub_merchant@novakorax.com', 'vendeur')
ON CONFLICT (id) DO UPDATE SET profile_type = 'vendeur';

INSERT INTO public.shops (id, owner_id, name, status, subscription_plan) VALUES
  ('ss222222-2222-2222-2222-222222222222', 'cc333333-3333-3333-3333-333333333333', 'Boutique Sub Test', 'active', 'free')
ON CONFLICT (id) DO NOTHING;

-- Nettoyer le buffer FHT existant pour ce vendeur pour eviter les interferences
DELETE FROM public.fht_donations_buffer WHERE user_id = 'cc333333-3333-3333-3333-333333333333';

-- 2. EXÉCUTION DE LA PROCÉDURE : process_vendor_subscription pour Plan Pro Business (25 000 FCFA)
SELECT public.process_vendor_subscription(
    'cc333333-3333-3333-3333-333333333333', -- Vendeur ID
    'pro', -- Plan Pro Business
    25000 -- 25 000 FCFA
) AS subscription_id;

-- 3. TEST 1 : Verifier que l'abonnement vendeur est bien actif dans public.vendor_subscriptions
SELECT 
  CASE WHEN EXISTS (
      SELECT 1 FROM public.vendor_subscriptions 
      WHERE vendor_id = 'cc333333-3333-3333-3333-333333333333' 
        AND plan_tier = 'pro' 
        AND price_fcfa = 25000 
        AND fht_donation_amount = 500 
        AND status = 'active'
  ) THEN 'PASS: L’abonnement a ete cree avec le bon tarif et montant FHT.'
  ELSE 'FAIL: L’abonnement est incorrect ou absent !'
  END AS test_subscription_creation;

-- 4. TEST 2 : Verifier que le plan de la boutique shops a ete mis a jour
SELECT 
  CASE WHEN subscription_plan = 'pro' THEN 'PASS: La boutique shops a ete mise a jour en plan Pro.'
  ELSE 'FAIL: La boutique shops a un plan incorrect (' || COALESCE(subscription_plan, 'NULL') || ') !'
  END AS test_shop_plan_update
FROM public.shops 
WHERE owner_id = 'cc333333-3333-3333-3333-333333333333';

-- 5. TEST 3 : Verifier que le don de 2% (500 FCFA) a bien ete injecte dans le fht_donations_buffer
SELECT 
  CASE WHEN EXISTS (
      SELECT 1 FROM public.fht_donations_buffer 
      WHERE user_id = 'cc333333-3333-3333-3333-333333333333' 
        AND amount = 500
  ) THEN 'PASS: Le don FHT de 2% (500 FCFA) a ete insere dans le buffer.'
  ELSE 'FAIL: Le don FHT est manquant ou le montant est errone dans le buffer !'
  END AS test_fht_donation_buffer;

-- 6. TEST 4 : Verifier la journalisation dans public.audit_logs
SELECT 
  CASE WHEN EXISTS (
      SELECT 1 FROM public.audit_logs 
      WHERE user_id = 'cc333333-3333-3333-3333-333333333333' 
        AND category = 'Finances'
  ) THEN 'PASS: Un log d’audit financier a ete genere.'
  ELSE 'FAIL: Le log d’audit est absent !'
  END AS test_audit_logging;

ROLLBACK;
