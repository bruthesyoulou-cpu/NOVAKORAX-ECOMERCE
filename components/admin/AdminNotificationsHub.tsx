'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Bell, Volume2, VolumeX, MessageSquare, Send, Loader2,
  CheckCheck, Smartphone, MessageCircle, Trash2, RefreshCw,
  Store, Truck, User, ShieldCheck
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { playAdminAlert, type AlertType } from '@/utils/adminAudioAlerts';
import InAppDeliveryChat from '@/components/chat/InAppDeliveryChat';

type AdminNotificationsHubProps = {
  isDarkMode?: boolean;
};

type AdminAlert = {
  id: string;
  alert_type: string;
  title: string;
  body: string | null;
  is_read: boolean;
  source_id: string | null;
  created_at: string;
};

type NotifLog = {
  id: string;
  recipient_phone: string;
  event_type: string;
  order_id: string | null;
  provider: string;
  status: string;
  sent_at: string;
};

const ALERT_CONFIG: Record<string, { emoji: string; color: string; label: string; sound: AlertType }> = {
  new_order:      { emoji: '🛍️', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',      label: 'Nouvelle commande',    sound: 'new_order'      },
  kyc_submission: { emoji: '🪪',  color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', label: 'Dossier KYC',          sound: 'kyc_submission' },
  incident:       { emoji: '🚨',  color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',          label: 'Panne & Incident d’Interface', sound: 'incident'       },
  message:        { emoji: '💬',  color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',    label: 'Message in-app',       sound: 'message'        },
  sync_success:   { emoji: '✅',  color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', label: 'Synchro réussie',   sound: 'sync_success'   },
};

const PROVIDER_BADGE: Record<string, string> = {
  whatsapp:     'bg-green-500/20 text-green-400',
  sms_fallback: 'bg-amber-500/20 text-amber-400',
  simulation:   'bg-slate-500/20 text-slate-400',
};

export default function AdminNotificationsHub({ isDarkMode = true }: AdminNotificationsHubProps) {
  const [activeSection, setActiveSection] = useState<'alerts' | 'whatsapp' | 'chat' | 'test'>('alerts');
  const [alerts, setAlerts]             = useState<AdminAlert[]>([]);
  const [notifLogs, setNotifLogs]       = useState<NotifLog[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const [loadingLogs, setLoadingLogs]   = useState(false);
  const [previewOrderId, setPreviewOrderId] = useState('NVK-20260821-A1');
  const [testPhone, setTestPhone]       = useState('+221771234567');
  const [testSending, setTestSending]   = useState(false);

  // ---------- Chargement des données ----------
  useEffect(() => {
    loadAlerts();
    loadNotifLogs();

    // Abonnement Realtime aux nouvelles alertes
    const ch = supabase
      .channel('admin_notif_hub')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'admin_alerts' }, (p) => {
        const a = p.new as AdminAlert;
        setAlerts(prev => [a, ...prev]);
        if (soundEnabled) playAdminAlert(a.alert_type as AlertType || 'new_order');
        toast.info(`${ALERT_CONFIG[a.alert_type]?.emoji || '🔔'} ${a.title}`, { description: a.body || undefined, duration: 6000 });
      })
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, [soundEnabled]);

  const loadAlerts = async () => {
    setLoadingAlerts(true);
    try {
      const { data } = await supabase
        .from('admin_alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30);
      setAlerts(data || []);
    } catch {
      // Données de démo
      setAlerts([
        { id: '1', alert_type: 'new_order',      title: 'Nouvelle commande NVK-001', body: 'Aminata Coulibaly — 45 000 FCFA', is_read: false, source_id: 'NVK-001', created_at: new Date(Date.now() - 120000).toISOString() },
        { id: '2', alert_type: 'kyc_submission',  title: 'Dossier livreur : Moussa D.', body: 'Scooter • Zone Cocody-Plateau', is_read: false, source_id: null, created_at: new Date(Date.now() - 300000).toISOString() },
        { id: '3', alert_type: 'incident',        title: 'Incident livraison NVK-003', body: 'Échec de remise — client absent', is_read: true, source_id: 'NVK-003', created_at: new Date(Date.now() - 900000).toISOString() },
        { id: '4', alert_type: 'message',         title: 'Nouveau message in-app',     body: 'Ibrahim B. → Coursier : "Digicode 4582"', is_read: true, source_id: null, created_at: new Date(Date.now() - 1800000).toISOString() },
      ]);
    } finally {
      setLoadingAlerts(false);
    }
  };

  const loadNotifLogs = async () => {
    setLoadingLogs(true);
    try {
      const { data } = await supabase
        .from('notification_logs')
        .select('*')
        .order('sent_at', { ascending: false })
        .limit(20);
      setNotifLogs(data || []);
    } catch {
      setNotifLogs([
        { id: '1', recipient_phone: '+221771234567', event_type: 'courier_in_transit', order_id: 'NVK-001', provider: 'whatsapp',     status: 'sent',   sent_at: new Date(Date.now() - 60000).toISOString() },
        { id: '2', recipient_phone: '+225051234567', event_type: 'order_delivered',    order_id: 'NVK-002', provider: 'whatsapp',     status: 'sent',   sent_at: new Date(Date.now() - 600000).toISOString() },
        { id: '3', recipient_phone: '+225076543210', event_type: 'order_assigned',     order_id: 'NVK-003', provider: 'sms_fallback', status: 'sent',   sent_at: new Date(Date.now() - 1200000).toISOString() },
        { id: '4', recipient_phone: '+22101111111',  event_type: 'kyc_approved',       order_id: null,       provider: 'simulation',   status: 'sent',   sent_at: new Date(Date.now() - 3600000).toISOString() },
      ]);
    } finally {
      setLoadingLogs(false);
    }
  };

  const markAllRead = async () => {
    setAlerts(prev => prev.map(a => ({ ...a, is_read: true })));
    await supabase.from('admin_alerts').update({ is_read: true }).eq('is_read', false);
    toast.success('Toutes les alertes marquées comme lues.');
  };

  const sendTestNotification = async () => {
    setTestSending(true);
    try {
      const res = await fetch('/api/notifications/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: testPhone,
          message: `🛍️ *TEST NOVAKORAX* — Bonjour ! Ceci est un test de notification WhatsApp/SMS envoyé depuis le Panel Admin. Commande : ${previewOrderId}. 🤝 Fondation FHT`,
          event: 'test',
          orderId: previewOrderId
        })
      });
      const data = await res.json();
      if (data.success) {
        playAdminAlert('sync_success');
        toast.success(`✅ Notification envoyée via ${data.provider === 'simulation' ? 'simulation (console)' : data.provider} !`);
      } else {
        toast.error(`Échec : ${data.error}`);
      }
    } catch {
      toast.error('Erreur réseau lors de l\'envoi du test.');
    } finally {
      setTestSending(false);
    }
  };

  const unreadCount = alerts.filter(a => !a.is_read).length;
  const formatTime  = (iso: string) => new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  // ---------- SOUS-SECTIONS ----------
  const sections = [
    { id: 'alerts',   label: `🔔 Alertes Temps Réel${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
    { id: 'whatsapp', label: '📲 Logs WhatsApp / SMS'         },
    { id: 'chat',     label: '💬 Chat Commande (Aperçu)'      },
    { id: 'test',     label: '🧪 Test Notifications'          },
  ];

  return (
    <div className="space-y-6">

      {/* En-tête */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-lg font-black uppercase tracking-wider text-orange-500 flex items-center gap-2">
            <Bell size={20} /> Centre de Notifications & Alertes Admin
          </h2>
          <p className="text-[11px] text-slate-400 font-mono mt-1">
            Sonneries Web Audio API • WhatsApp Business / SMS Twilio • Chat Realtime multi-rôles
          </p>
        </div>

        {/* Toggle son */}
        <button
          onClick={() => { setSoundEnabled(s => !s); toast.info(soundEnabled ? 'Sonneries désactivées 🔇' : 'Sonneries activées 🔔'); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs uppercase border cursor-pointer transition-all ${
            soundEnabled
              ? 'bg-orange-500/20 text-orange-400 border-orange-500/30 hover:bg-orange-500/30'
              : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
          }`}
        >
          {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          Sonneries {soundEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Navigation sections */}
      <div className="flex flex-wrap gap-2">
        {sections.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              activeSection === s.id
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950'
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* ===== SECTION : ALERTES TEMPS RÉEL ===== */}
      {activeSection === 'alerts' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
              Flux d'alertes en direct — Supabase Realtime
            </h3>
            <div className="flex gap-2">
              <button onClick={loadAlerts} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 cursor-pointer">
                <RefreshCw size={13} className={loadingAlerts ? 'animate-spin' : ''} />
              </button>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="px-3 py-1 rounded-lg bg-white/5 text-slate-400 text-[10px] font-bold hover:bg-white/10 cursor-pointer">
                  <CheckCheck size={12} className="inline mr-1" />Tout marquer lu
                </button>
              )}
            </div>
          </div>

          {/* Légende des types de sons */}
          <div className="p-3 rounded-xl bg-black/30 border border-white/10">
            <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-2">Types de sonneries Web Audio API</p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {Object.entries(ALERT_CONFIG).map(([type, cfg]) => (
                <button
                  key={type}
                  onClick={() => playAdminAlert(cfg.sound)}
                  className={`px-2 py-1.5 rounded-lg border text-[9px] font-bold cursor-pointer hover:opacity-80 transition-all flex items-center gap-1 ${cfg.color}`}
                  title={`Tester la sonnerie "${cfg.label}"`}
                >
                  {cfg.emoji} {cfg.label}
                </button>
              ))}
            </div>
            <p className="text-[8px] text-slate-600 font-mono mt-2">▶ Cliquez pour tester chaque sonnerie</p>
          </div>

          {loadingAlerts ? (
            <div className="flex items-center justify-center h-24"><Loader2 size={20} className="animate-spin text-cyan-400" /></div>
          ) : (
            <div className="space-y-2">
              {alerts.map(alert => {
                const cfg = ALERT_CONFIG[alert.alert_type] || ALERT_CONFIG.new_order;
                return (
                  <div key={alert.id} className={`p-3 rounded-xl border flex items-start gap-3 transition-all ${cfg.color} ${!alert.is_read ? 'opacity-100' : 'opacity-50'}`}>
                    <span className="text-lg flex-shrink-0 mt-0.5">{cfg.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white">{alert.title}</span>
                        {!alert.is_read && (
                          <span className="text-[8px] bg-red-500 text-white px-1.5 py-0.5 rounded font-black">NOUVEAU</span>
                        )}
                      </div>
                      {alert.body && <p className="text-[10px] text-slate-300 font-mono mt-0.5">{alert.body}</p>}
                      <p className="text-[8px] text-slate-500 font-mono mt-1">{formatTime(alert.created_at)} • {cfg.label}</p>
                    </div>
                  </div>
                );
              })}
              {alerts.length === 0 && (
                <p className="text-center text-xs text-slate-500 py-8 font-mono">Aucune alerte pour l'instant. En attente Realtime...</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===== SECTION : LOGS WHATSAPP/SMS ===== */}
      {activeSection === 'whatsapp' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
              Historique des notifications envoyées
            </h3>
            <button onClick={loadNotifLogs} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 cursor-pointer">
              <RefreshCw size={13} className={loadingLogs ? 'animate-spin' : ''} />
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-black/30">
                  <th className="text-left px-3 py-2 text-[10px] font-mono text-slate-400 uppercase">Heure</th>
                  <th className="text-left px-3 py-2 text-[10px] font-mono text-slate-400 uppercase">Destinataire</th>
                  <th className="text-left px-3 py-2 text-[10px] font-mono text-slate-400 uppercase">Événement</th>
                  <th className="text-left px-3 py-2 text-[10px] font-mono text-slate-400 uppercase">Commande</th>
                  <th className="text-left px-3 py-2 text-[10px] font-mono text-slate-400 uppercase">Canal</th>
                  <th className="text-left px-3 py-2 text-[10px] font-mono text-slate-400 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {notifLogs.map(log => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-3 py-2 font-mono text-slate-400 text-[10px] whitespace-nowrap">{formatTime(log.sent_at)}</td>
                    <td className="px-3 py-2 font-mono text-slate-300 text-[10px]">{log.recipient_phone}</td>
                    <td className="px-3 py-2 text-slate-300 text-[10px]">{log.event_type.replace(/_/g, ' ')}</td>
                    <td className="px-3 py-2 font-mono text-cyan-400 text-[10px]">{log.order_id || '—'}</td>
                    <td className="px-3 py-2">
                      <span className={`text-[9px] px-2 py-0.5 rounded font-bold ${PROVIDER_BADGE[log.provider] || 'bg-white/10 text-slate-400'}`}>
                        {log.provider === 'whatsapp' ? '💬 WhatsApp' : log.provider === 'sms_fallback' ? '📱 SMS' : '🔵 Simulation'}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span className={`text-[9px] font-bold ${log.status === 'sent' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {log.status === 'sent' ? '✅ Envoyé' : '❌ Échoué'}
                      </span>
                    </td>
                  </tr>
                ))}
                {notifLogs.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-6 text-slate-500 text-xs font-mono">Aucun log de notification.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===== SECTION : APERÇU CHAT ===== */}
      {activeSection === 'chat' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">Aperçu Chat Admin — Commande</h3>
            <div className="flex items-center gap-2">
              <label className="text-[10px] text-slate-400 font-mono">ID :</label>
              <input
                value={previewOrderId}
                onChange={e => setPreviewOrderId(e.target.value)}
                className="px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-xs text-white font-mono w-44 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
          <div className="max-h-[500px]">
            <InAppDeliveryChat
              orderId={previewOrderId}
              currentRole="admin"
              currentUserName="Admin Novakorax"
            />
          </div>
        </div>
      )}

      {/* ===== SECTION : TEST NOTIFICATIONS ===== */}
      {activeSection === 'test' && (
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
            Envoyer une notification de test
          </h3>

          <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4 max-w-lg">
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-mono uppercase">Numéro de téléphone (format international)</label>
              <input
                value={testPhone}
                onChange={e => setTestPhone(e.target.value)}
                placeholder="+221771234567"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-mono uppercase">ID Commande de référence</label>
              <input
                value={previewOrderId}
                onChange={e => setPreviewOrderId(e.target.value)}
                placeholder="NVK-20260821-A1"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-[10px] text-green-300 font-mono">
              📲 Message qui sera envoyé :<br/>
              <span className="text-slate-400">
                🛍️ TEST NOVAKORAX — Ceci est un test de notification WhatsApp. Commande : {previewOrderId}. 🤝 Fondation FHT
              </span>
            </div>

            <button
              onClick={sendTestNotification}
              disabled={testSending || !testPhone.trim()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {testSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              {testSending ? 'Envoi en cours...' : 'Envoyer notification test'}
            </button>

            <p className="text-[9px] text-slate-500 font-mono text-center">
              Sans clés Twilio configurées → mode Simulation (log console uniquement)
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
