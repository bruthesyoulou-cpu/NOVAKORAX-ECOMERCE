-- =========================================================================
-- SQL Migration: 39_storage_buckets_and_policies.sql
-- Module: Infrastructure de Stockage Supabase Storage, Buckets & Sécurité RLS
-- =========================================================================

BEGIN;

-- 1. CRÉATION ET CONFIGURATION DES BUCKETS DE STOCKAGE (`storage.buckets`)

-- Bucket 1: Photos de vêtements & Modèles 3D/AR pour le Market (Public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images', 
    'product-images', 
    TRUE, 
    10485760, -- 10 MB limit
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'model/gltf-binary', 'model/gltf+json', 'application/octet-stream']
)
ON CONFLICT (id) DO UPDATE SET 
    public = TRUE, 
    file_size_limit = 10485760, 
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'model/gltf-binary', 'model/gltf+json', 'application/octet-stream'];

-- Bucket 2: Logos & Bannières de Boutiques pour le Hub Vendeur (Public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'shop-assets', 
    'shop-assets', 
    TRUE, 
    10485760, -- 10 MB limit
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET 
    public = TRUE, 
    file_size_limit = 10485760, 
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];

-- Bucket 3: Avatars Profil Client & Livreurs (Public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars', 
    'avatars', 
    TRUE, 
    5242880, -- 5 MB limit
    ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET 
    public = TRUE, 
    file_size_limit = 5242880, 
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp'];

-- Bucket 4: Pièces Justificatives CNI / Permis KYC (PRIVÉ - URLs pré-signées uniquement)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'kyc-documents', 
    'kyc-documents', 
    FALSE, -- Bucket Privé
    15728640, -- 15 MB limit
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET 
    public = FALSE, 
    file_size_limit = 15728640, 
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];


-- =========================================================================
-- 2. POLITIQUES DE SÉCURITÉ RLS SUR `storage.objects`
-- (Note: RLS est déjà activé par défaut sur storage.objects dans Supabase)
-- =========================================================================

-- BUCKET `product-images` (Market & 3D AR)
DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
CREATE POLICY "Public read product images" ON storage.objects
    FOR SELECT USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Vendors upload product images" ON storage.objects;
CREATE POLICY "Vendors upload product images" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'product-images' 
        AND (auth.role() = 'authenticated' OR public.check_is_admin(auth.uid()))
    );

DROP POLICY IF EXISTS "Vendors update product images" ON storage.objects;
CREATE POLICY "Vendors update product images" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'product-images' 
        AND (auth.role() = 'authenticated' OR public.check_is_admin(auth.uid()))
    );

DROP POLICY IF EXISTS "Vendors delete product images" ON storage.objects;
CREATE POLICY "Vendors delete product images" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'product-images' 
        AND (auth.role() = 'authenticated' OR public.check_is_admin(auth.uid()))
    );

-- BUCKET `shop-assets` (Logos & Bannières)
DROP POLICY IF EXISTS "Public read shop assets" ON storage.objects;
CREATE POLICY "Public read shop assets" ON storage.objects
    FOR SELECT USING (bucket_id = 'shop-assets');

DROP POLICY IF EXISTS "Vendors upload shop assets" ON storage.objects;
CREATE POLICY "Vendors upload shop assets" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'shop-assets' 
        AND (auth.role() = 'authenticated' OR public.check_is_admin(auth.uid()))
    );

DROP POLICY IF EXISTS "Vendors update shop assets" ON storage.objects;
CREATE POLICY "Vendors update shop assets" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'shop-assets' 
        AND (auth.role() = 'authenticated' OR public.check_is_admin(auth.uid()))
    );

DROP POLICY IF EXISTS "Vendors delete shop assets" ON storage.objects;
CREATE POLICY "Vendors delete shop assets" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'shop-assets' 
        AND (auth.role() = 'authenticated' OR public.check_is_admin(auth.uid()))
    );

-- BUCKET `avatars` (Avatars Utilisateurs & Livreurs)
DROP POLICY IF EXISTS "Public read avatars" ON storage.objects;
CREATE POLICY "Public read avatars" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users upload own avatar" ON storage.objects;
CREATE POLICY "Users upload own avatar" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'avatars' 
        AND (
            (storage.foldername(name))[1] = auth.uid()::text 
            OR auth.role() = 'authenticated'
            OR public.check_is_admin(auth.uid())
        )
    );

DROP POLICY IF EXISTS "Users update own avatar" ON storage.objects;
CREATE POLICY "Users update own avatar" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'avatars' 
        AND (
            (storage.foldername(name))[1] = auth.uid()::text 
            OR public.check_is_admin(auth.uid())
        )
    );

DROP POLICY IF EXISTS "Users delete own avatar" ON storage.objects;
CREATE POLICY "Users delete own avatar" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'avatars' 
        AND (
            (storage.foldername(name))[1] = auth.uid()::text 
            OR public.check_is_admin(auth.uid())
        )
    );

-- BUCKET `kyc-documents` (Pièces Privées CNI / Permis / RCCM)
DROP POLICY IF EXISTS "Restricted read kyc documents" ON storage.objects;
CREATE POLICY "Restricted read kyc documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'kyc-documents' 
        AND (
            (storage.foldername(name))[1] = auth.uid()::text 
            OR public.check_is_admin(auth.uid())
        )
    );

DROP POLICY IF EXISTS "Users upload kyc documents" ON storage.objects;
CREATE POLICY "Users upload kyc documents" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'kyc-documents' 
        AND (
            (storage.foldername(name))[1] = auth.uid()::text 
            OR auth.role() = 'authenticated'
            OR public.check_is_admin(auth.uid())
        )
    );

DROP POLICY IF EXISTS "Super Admin delete kyc documents" ON storage.objects;
CREATE POLICY "Super Admin delete kyc documents" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'kyc-documents' 
        AND public.check_is_admin(auth.uid())
    );

COMMIT;
