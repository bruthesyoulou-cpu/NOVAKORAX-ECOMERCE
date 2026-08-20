-- SQL Migration: 05_fht_blockchain.sql
-- Module: Heaven Terrence Foundation (FHT) & Cryptographic Donation Blockchain Rollup

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. TABLE: fht_projects
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.fht_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    target_amount NUMERIC NOT NULL CHECK (target_amount >= 0),
    current_amount NUMERIC DEFAULT 0 CHECK (current_amount >= 0),
    status TEXT DEFAULT 'En cours' CHECK (status IN ('En cours', 'Clôturée')),
    start_date DATE DEFAULT CURRENT_DATE,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for fht_projects
ALTER TABLE public.fht_projects ENABLE ROW LEVEL SECURITY;

-- Policies for fht_projects
CREATE POLICY "Allow public read for FHT projects" 
ON public.fht_projects FOR SELECT 
USING (true);

-- Allow admins/vendeurs (or service_role) to insert/update/delete
CREATE POLICY "Allow admins to manage FHT projects" 
ON public.fht_projects FOR ALL
USING (
    auth.uid() IN (SELECT id FROM public.profiles WHERE profile_type = 'vendeur')
)
WITH CHECK (
    auth.uid() IN (SELECT id FROM public.profiles WHERE profile_type = 'vendeur')
);

-- =========================================================================
-- 2. TABLE: fht_donations_buffer
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.fht_donations_buffer (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    donor_name TEXT DEFAULT 'Donateur Anonyme',
    amount NUMERIC NOT NULL CHECK (amount > 0),
    project_id UUID REFERENCES public.fht_projects(id) ON DELETE SET NULL,
    order_id UUID, -- Optionnel, si lié à un achat boutique
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for fht_donations_buffer
ALTER TABLE public.fht_donations_buffer ENABLE ROW LEVEL SECURITY;

-- Policies for fht_donations_buffer
-- 1. Allow public or logged-in users to view their own donation buffer rows
CREATE POLICY "Users can view their own buffer donations" 
ON public.fht_donations_buffer FOR SELECT 
USING (auth.uid() = user_id OR user_id IS NULL);

-- 2. Allow insertion of donations by any user (checkout or direct donations)
CREATE POLICY "Allow anyone to insert into donation buffer" 
ON public.fht_donations_buffer FOR INSERT 
WITH CHECK (true);

-- 3. Only service_role can delete or update from buffer (done during rollup)
CREATE POLICY "Restrict updates/deletes to service role"
ON public.fht_donations_buffer FOR ALL
USING (false)
WITH CHECK (false);

-- Index for lookup speed during rollup
CREATE INDEX IF NOT EXISTS idx_fht_donations_buffer_created_at ON public.fht_donations_buffer(created_at);

-- =========================================================================
-- 3. TABLE: fht_blockchain_blocks
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.fht_blockchain_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    block_index BIGINT UNIQUE NOT NULL,
    previous_hash TEXT NOT NULL,
    merkle_root TEXT NOT NULL,
    block_hash TEXT UNIQUE NOT NULL,
    payload JSONB NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for fht_blockchain_blocks
ALTER TABLE public.fht_blockchain_blocks ENABLE ROW LEVEL SECURITY;

-- Policies for fht_blockchain_blocks
-- 1. Allow public read of the blockchain for ultimate transparency
CREATE POLICY "Allow public read for blockchain blocks" 
ON public.fht_blockchain_blocks FOR SELECT 
USING (true);

-- 2. No direct client insertion/updating/deletion allowed (only service_role during rollup)
CREATE POLICY "Restrict block insertion to service role"
ON public.fht_blockchain_blocks FOR ALL
USING (false)
WITH CHECK (false);

-- Index for ordering
CREATE INDEX IF NOT EXISTS idx_fht_blockchain_blocks_index ON public.fht_blockchain_blocks(block_index DESC);

-- =========================================================================
-- 4. AUTOMATIC TIMESTAMPS AND DYNAMIC ALLOCATION TRIGGERS
-- =========================================================================
CREATE OR REPLACE FUNCTION public.handle_update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_fht_projects_timestamp
    BEFORE UPDATE ON public.fht_projects
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

-- Trigger function to automatically update `current_amount` in fht_projects upon a donation insertion
CREATE OR REPLACE FUNCTION public.handle_new_donation_impact()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.project_id IS NOT NULL THEN
        UPDATE public.fht_projects 
        SET current_amount = current_amount + NEW.amount
        WHERE id = NEW.project_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_donation_inserted
    AFTER INSERT ON public.fht_donations_buffer
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_donation_impact();

-- =========================================================================
-- 5. INITIAL SEED DATA
-- =========================================================================
INSERT INTO public.fht_projects (id, title, description, target_amount, current_amount, status, start_date, end_date)
VALUES 
    ('f0000000-0000-0000-0000-000000000001', 'Campagne Humanitaire Été 2026 (Vivres & Vêtements)', 'Distribution de vivres de première nécessité et de vêtements chauds pour les communautés défavorisées.', 2500000, 1850000, 'En cours', '2026-06-12', '2026-09-30'),
    ('f0000000-0000-0000-0000-000000000002', 'Distribution de kits scolaires', 'Achat et distribution de cahiers, stylos et sacs à dos pour les enfants de familles en situation de précarité pour la rentrée.', 1500000, 450000, 'En cours', '2026-07-01', '2026-10-15'),
    ('f0000000-0000-0000-0000-000000000003', 'Accès à l''eau potable - Forages du Sud', 'Construction de puits et de systèmes de purification d''eau dans les villages reculés.', 5000000, 3200000, 'En cours', '2026-05-15', '2026-12-31')
ON CONFLICT (id) DO NOTHING;
