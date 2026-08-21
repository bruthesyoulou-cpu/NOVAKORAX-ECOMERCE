-- SQL Migration: 22_courier_dashboard.sql
-- Module: Dashboard Mobile Livreur — Suivi GPS, État réseau et Synchronisation hors-ligne

-- 1. COLONNES SUPPLÉMENTAIRES DANS couriers (état de disponibilité et qualité réseau)
ALTER TABLE public.couriers ADD COLUMN IF NOT EXISTS network_quality TEXT DEFAULT 'unknown';
ALTER TABLE public.couriers ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMP WITH TIME ZONE;

-- 2. TABLE: courier_location_history (Historique GPS des positions)
CREATE TABLE IF NOT EXISTS public.courier_location_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    courier_id UUID REFERENCES public.couriers(id) ON DELETE CASCADE,
    latitude NUMERIC(9, 6) NOT NULL,
    longitude NUMERIC(9, 6) NOT NULL,
    accuracy NUMERIC(8, 2),
    source TEXT DEFAULT 'gps' CHECK (source IN ('gps', 'ip', 'manual')),
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.courier_location_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couriers can insert their own location"
ON public.courier_location_history FOR INSERT
WITH CHECK (
    EXISTS (SELECT 1 FROM public.couriers WHERE id = courier_id AND profile_id = auth.uid())
);

CREATE POLICY "Admins can view all location history"
ON public.courier_location_history FOR SELECT
USING (public.check_is_admin(auth.uid()));

CREATE INDEX IF NOT EXISTS idx_location_history_courier_id ON public.courier_location_history(courier_id);
CREATE INDEX IF NOT EXISTS idx_location_history_recorded_at ON public.courier_location_history(recorded_at);

-- 3. TABLE: offline_sync_queue (File d'attente hors-ligne comme miroir Supabase de IndexedDB)
CREATE TABLE IF NOT EXISTS public.offline_sync_queue (
    id TEXT PRIMARY KEY,
    courier_id UUID REFERENCES public.couriers(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL CHECK (action_type IN ('pickup', 'dropoff', 'location_update', 'status_change')),
    data JSONB NOT NULL,
    synced_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.offline_sync_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couriers can manage their own offline queue"
ON public.offline_sync_queue FOR ALL
USING (
    EXISTS (SELECT 1 FROM public.couriers WHERE id = courier_id AND profile_id = auth.uid())
)
WITH CHECK (
    EXISTS (SELECT 1 FROM public.couriers WHERE id = courier_id AND profile_id = auth.uid())
);

CREATE INDEX IF NOT EXISTS idx_offline_sync_queue_courier_id ON public.offline_sync_queue(courier_id);
CREATE INDEX IF NOT EXISTS idx_offline_sync_queue_synced ON public.offline_sync_queue(synced_at);
