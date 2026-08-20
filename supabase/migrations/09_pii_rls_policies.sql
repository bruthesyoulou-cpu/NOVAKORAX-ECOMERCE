-- SQL Migration: 09_pii_rls_policies.sql
-- Module: Durcissement RLS & Cloisonnement Strict des Données PII (Profiles, Addresses, Orders, Tickets, Audits, Carts)
-- Cible: profiles, user_addresses, orders, support_tickets, audit_logs, carts, cart_participants, cart_items

-- =========================================================================
-- 1. CRÉATION DES TABLES SUPPORTS (si non existantes)
-- =========================================================================

-- Table: orders
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'En attente',
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table: carts
CREATE TABLE IF NOT EXISTS public.carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    is_collective BOOLEAN DEFAULT false,
    share_token TEXT,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table: cart_participants
CREATE TABLE IF NOT EXISTS public.cart_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID REFERENCES public.carts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_cart_participant UNIQUE (cart_id, user_id)
);

-- Table: cart_items
CREATE TABLE IF NOT EXISTS public.cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID REFERENCES public.carts(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    added_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 2. ACTIVATION & FORCE ROW LEVEL SECURITY (RLS)
-- =========================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_addresses FORCE ROW LEVEL SECURITY;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders FORCE ROW LEVEL SECURITY;

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets FORCE ROW LEVEL SECURITY;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;

ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts FORCE ROW LEVEL SECURITY;

ALTER TABLE public.cart_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_participants FORCE ROW LEVEL SECURITY;

ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items FORCE ROW LEVEL SECURITY;

-- =========================================================================
-- 3. NETTOYAGE DES ANCIENNES POLITIQUES RLS
-- =========================================================================

-- Profiles
DROP POLICY IF EXISTS "Allow public read for basic profile information" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Allow admins to perform all operations on profiles" ON public.profiles;
DROP POLICY IF EXISTS "profiles_client_policy" ON public.profiles;

-- Addresses
DROP POLICY IF EXISTS "Users can view their own addresses" ON public.user_addresses;
DROP POLICY IF EXISTS "Users can insert their own addresses" ON public.user_addresses;
DROP POLICY IF EXISTS "Users can update their own addresses" ON public.user_addresses;
DROP POLICY IF EXISTS "Users can delete their own addresses" ON public.user_addresses;
DROP POLICY IF EXISTS "user_addresses_policy" ON public.user_addresses;

-- Orders
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can insert their own orders" ON public.orders;
DROP POLICY IF EXISTS "orders_policy" ON public.orders;

-- Tickets
DROP POLICY IF EXISTS "Users can view their own support tickets" ON public.support_tickets;
DROP POLICY IF EXISTS "Users can create their own support tickets" ON public.support_tickets;
DROP POLICY IF EXISTS "Users can update their own support tickets" ON public.support_tickets;
DROP POLICY IF EXISTS "support_tickets_policy" ON public.support_tickets;

-- Audit Logs
DROP POLICY IF EXISTS "Users can view their own audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Users can insert their own audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "No updates on audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "No deletes on audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "audit_logs_select_policy" ON public.audit_logs;
DROP POLICY IF EXISTS "audit_logs_insert_policy" ON public.audit_logs;
DROP POLICY IF EXISTS "audit_logs_admin_update_delete_policy" ON public.audit_logs;

-- Carts
DROP POLICY IF EXISTS "Users can view their own carts" ON public.carts;
DROP POLICY IF EXISTS "Users can manage their own carts" ON public.carts;
DROP POLICY IF EXISTS "carts_policy" ON public.carts;

-- Cart Participants
DROP POLICY IF EXISTS "Users can manage cart participants" ON public.cart_participants;
DROP POLICY IF EXISTS "cart_participants_policy" ON public.cart_participants;

-- Cart Items
DROP POLICY IF EXISTS "Users can manage cart items" ON public.cart_items;
DROP POLICY IF EXISTS "cart_items_policy" ON public.cart_items;

-- Products (Durcissement et alignement vendeur / admin)
DROP POLICY IF EXISTS "Allow shop owners to manage products in their shop" ON public.products;
DROP POLICY IF EXISTS "Allow admins to manage all products" ON public.products;
DROP POLICY IF EXISTS "Allow public read for published products" ON public.products;

-- =========================================================================
-- 4. CRÉATION DES POLITIQUES RLS SÉCURISÉES & CLOISONNÉES
-- =========================================================================

-- -------------------------------------------------------------------------
-- TABLE: profiles
-- -------------------------------------------------------------------------
-- Les clients ne peuvent lire ou modifier que leur propre profil.
-- Les admins disposent de privilèges globaux.
CREATE POLICY "profiles_strict_policy" ON public.profiles
FOR ALL
USING (auth.uid() = id OR public.check_is_admin(auth.uid()))
WITH CHECK (auth.uid() = id OR public.check_is_admin(auth.uid()));

-- -------------------------------------------------------------------------
-- TABLE: user_addresses
-- -------------------------------------------------------------------------
-- Seul le propriétaire ou un admin peut manipuler l'adresse.
CREATE POLICY "user_addresses_strict_policy" ON public.user_addresses
FOR ALL
USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

-- -------------------------------------------------------------------------
-- TABLE: orders
-- -------------------------------------------------------------------------
-- Accès client limité à ses propres commandes. Accès total pour l'admin.
CREATE POLICY "orders_strict_policy" ON public.orders
FOR ALL
USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

-- -------------------------------------------------------------------------
-- TABLE: support_tickets
-- -------------------------------------------------------------------------
-- Accès restreint à l'utilisateur concerné ou à l'administrateur.
CREATE POLICY "support_tickets_strict_policy" ON public.support_tickets
FOR ALL
USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

-- -------------------------------------------------------------------------
-- TABLE: audit_logs
-- -------------------------------------------------------------------------
-- Un utilisateur ne voit que ses propres logs d'audit. L'admin voit tout.
CREATE POLICY "audit_logs_select_strict_policy" ON public.audit_logs
FOR SELECT
USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

-- Insertion de logs autorisée si liée à l'utilisateur ou par le système.
CREATE POLICY "audit_logs_insert_strict_policy" ON public.audit_logs
FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()) OR user_id IS NULL);

-- Résistance aux altérations : aucune mise à jour ni suppression possible sauf pour l'admin.
CREATE POLICY "audit_logs_alter_admin_only_policy" ON public.audit_logs
FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

-- -------------------------------------------------------------------------
-- TABLE: carts
-- -------------------------------------------------------------------------
-- Un panier n'est visible/modifiable que par l'hôte, les participants et les admins.
CREATE POLICY "carts_strict_policy" ON public.carts
FOR ALL
USING (
    auth.uid() = host_user_id 
    OR EXISTS (SELECT 1 FROM public.cart_participants WHERE cart_id = id AND user_id = auth.uid()) 
    OR public.check_is_admin(auth.uid())
)
WITH CHECK (
    auth.uid() = host_user_id 
    OR public.check_is_admin(auth.uid())
);

-- -------------------------------------------------------------------------
-- TABLE: cart_participants
-- -------------------------------------------------------------------------
-- Seul l'utilisateur lui-même, l'hôte du panier ou l'admin peut gérer les participants.
CREATE POLICY "cart_participants_strict_policy" ON public.cart_participants
FOR ALL
USING (
    auth.uid() = user_id 
    OR EXISTS (SELECT 1 FROM public.carts WHERE id = cart_id AND host_user_id = auth.uid())
    OR public.check_is_admin(auth.uid())
)
WITH CHECK (
    auth.uid() = user_id 
    OR EXISTS (SELECT 1 FROM public.carts WHERE id = cart_id AND host_user_id = auth.uid())
    OR public.check_is_admin(auth.uid())
);

-- -------------------------------------------------------------------------
-- TABLE: cart_items
-- -------------------------------------------------------------------------
-- Seul l'hôte, les participants ou l'admin peuvent gérer les articles du panier.
CREATE POLICY "cart_items_strict_policy" ON public.cart_items
FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.carts 
        WHERE id = cart_id 
        AND (host_user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.cart_participants WHERE cart_id = carts.id AND user_id = auth.uid()))
    )
    OR public.check_is_admin(auth.uid())
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.carts 
        WHERE id = cart_id 
        AND (host_user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.cart_participants WHERE cart_id = carts.id AND user_id = auth.uid()))
    )
    OR public.check_is_admin(auth.uid())
);

-- -------------------------------------------------------------------------
-- TABLE: products (Durcissement additionnel vendeur et admin)
-- -------------------------------------------------------------------------
-- Tout le monde peut voir les produits publiés.
CREATE POLICY "products_read_policy" ON public.products
FOR SELECT
USING (status = 'published' OR public.check_is_admin(auth.uid()));

-- Les vendeurs ont un accès cloisonné à la gestion de leurs propres produits via leur boutique ('auth.uid() = owner_id' sur 'shops' lié).
CREATE POLICY "products_vendor_strict_policy" ON public.products
FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.shops
        WHERE id = products.shop_id AND owner_id = auth.uid()
    )
    OR public.check_is_admin(auth.uid())
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.shops
        WHERE id = products.shop_id AND owner_id = auth.uid()
    )
    OR public.check_is_admin(auth.uid())
);

-- =========================================================================
-- 5. AUTOMATIONS & TRIGGERS DE TIMESTAMPS
-- =========================================================================
DROP TRIGGER IF EXISTS set_orders_timestamp ON public.orders;
CREATE TRIGGER set_orders_timestamp
    BEFORE UPDATE ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

DROP TRIGGER IF EXISTS set_carts_timestamp ON public.carts;
CREATE TRIGGER set_carts_timestamp
    BEFORE UPDATE ON public.carts
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

DROP TRIGGER IF EXISTS set_cart_items_timestamp ON public.cart_items;
CREATE TRIGGER set_cart_items_timestamp
    BEFORE UPDATE ON public.cart_items
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
