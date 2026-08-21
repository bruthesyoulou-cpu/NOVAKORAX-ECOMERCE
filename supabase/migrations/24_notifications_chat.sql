-- SQL Migration: 24_notifications_chat.sql
-- Module: Messagerie In-App, Sonneries Admin & Notifications WhatsApp/SMS

-- =========================================================================
-- 1. TABLE: delivery_messages (Historique du chat par commande)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.delivery_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT NOT NULL,           -- Référence souple à l'identifiant de commande (NVK-...)
    sender TEXT NOT NULL CHECK (sender IN ('client', 'vendor', 'courier', 'admin')),
    sender_name TEXT NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation de la Sécurité Row Level Security
ALTER TABLE public.delivery_messages ENABLE ROW LEVEL SECURITY;

-- Tout utilisateur authentifié peut lire les messages de ses commandes
CREATE POLICY "Allow authenticated users to read messages"
ON public.delivery_messages FOR SELECT
USING (auth.role() = 'authenticated');

-- Tout utilisateur authentifié peut envoyer un message
CREATE POLICY "Allow authenticated users to insert messages"
ON public.delivery_messages FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- Seul l'admin peut mettre à jour (ex: marquer lu)
CREATE POLICY "Allow admins to update messages"
ON public.delivery_messages FOR UPDATE
USING (public.check_is_admin(auth.uid()));

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_delivery_messages_order_id ON public.delivery_messages(order_id);
CREATE INDEX IF NOT EXISTS idx_delivery_messages_created_at ON public.delivery_messages(created_at);

-- Activer Realtime pour cette table (Supabase Realtime publie automatiquement les INSERT)
ALTER TABLE public.delivery_messages REPLICA IDENTITY FULL;


-- =========================================================================
-- 2. TABLE: notification_logs (Historique des notifications WhatsApp/SMS envoyées)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_phone TEXT NOT NULL,
    event_type TEXT NOT NULL,         -- 'order_assigned', 'delivered', 'kyc_approved', etc.
    order_id TEXT,
    provider TEXT DEFAULT 'simulation' CHECK (provider IN ('whatsapp', 'sms_fallback', 'simulation')),
    status TEXT DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'pending')),
    message_sid TEXT,                 -- SID retourné par Twilio
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow admins to view notification logs"
ON public.notification_logs FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

-- Index
CREATE INDEX IF NOT EXISTS idx_notification_logs_order_id ON public.notification_logs(order_id);
CREATE INDEX IF NOT EXISTS idx_notification_logs_sent_at  ON public.notification_logs(sent_at);


-- =========================================================================
-- 3. TABLE: admin_alerts (File des alertes sonores visionnées par l'admin)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.admin_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_type TEXT NOT NULL CHECK (alert_type IN ('new_order', 'kyc_submission', 'incident', 'message', 'sync_success')),
    title TEXT NOT NULL,
    body TEXT,
    is_read BOOLEAN DEFAULT false,
    source_id TEXT,                    -- ID de l'entité déclencheuse (commande, candidature, etc.)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.admin_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow admins to manage alerts"
ON public.admin_alerts FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

CREATE INDEX IF NOT EXISTS idx_admin_alerts_is_read    ON public.admin_alerts(is_read);
CREATE INDEX IF NOT EXISTS idx_admin_alerts_created_at ON public.admin_alerts(created_at);

-- Réplication temps réel
ALTER TABLE public.admin_alerts REPLICA IDENTITY FULL;


-- =========================================================================
-- 4. FONCTION: create_admin_alert (Déclenchée par les triggers)
-- =========================================================================
CREATE OR REPLACE FUNCTION public.create_admin_alert(
    p_type      TEXT,
    p_title     TEXT,
    p_body      TEXT DEFAULT NULL,
    p_source_id TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO public.admin_alerts (alert_type, title, body, source_id)
    VALUES (p_type, p_title, p_body, p_source_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- =========================================================================
-- 5. TRIGGERS AUTOMATIQUES D'ALERTE ADMIN
-- =========================================================================

-- Trigger sur nouvelle candidature livreur → alerte sonore KYC
CREATE OR REPLACE FUNCTION public.notify_admin_on_kyc()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM public.create_admin_alert(
        'kyc_submission',
        'Nouvelle candidature Livreur',
        'Candidat : ' || NEW.full_name || ' — Véhicule : ' || NEW.vehicle_type,
        NEW.id::TEXT
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_admin_alert_kyc ON public.courier_applications;
CREATE TRIGGER trg_admin_alert_kyc
    AFTER INSERT ON public.courier_applications
    FOR EACH ROW EXECUTE FUNCTION public.notify_admin_on_kyc();


-- Trigger sur nouvelle commande → alerte sonore commande
CREATE OR REPLACE FUNCTION public.notify_admin_on_delivery()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'pending' THEN
        PERFORM public.create_admin_alert(
            'new_order',
            'Nouvelle commande créée',
            'Commande : ' || NEW.order_number || ' — Client : ' || NEW.customer_name,
            NEW.id::TEXT
        );
    END IF;

    -- Alerte incident si la livraison échoue
    IF NEW.status = 'failed' AND OLD.status != 'failed' THEN
        PERFORM public.create_admin_alert(
            'incident',
            'Incident de livraison',
            'Commande ' || NEW.order_number || ' — Échec de remise au client.',
            NEW.id::TEXT
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_admin_alert_delivery ON public.deliveries;
CREATE TRIGGER trg_admin_alert_delivery
    AFTER INSERT OR UPDATE ON public.deliveries
    FOR EACH ROW EXECUTE FUNCTION public.notify_admin_on_delivery();
