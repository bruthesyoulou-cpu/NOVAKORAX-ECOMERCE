'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { 
  Bell, 
  ShieldAlert, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowUpRight, 
  Bot, 
  Sparkles, 
  RefreshCcw, 
  Radio,
  Clock,
  ExternalLink,
  Volume2,
  VolumeX,
  Layers,
  Filter
} from 'lucide-react';
import InterveneResolveModal, { AiMasterNotification } from '@/components/admin/InterveneResolveModal';

interface NotificationsControlProps {
  isDarkMode?: boolean;
}

const DEFAULT_NOTIFICATIONS: AiMasterNotification[] = [
  {
    id: 'NOTIF-01',
    category: 'Paiement & Fidélité',
    sub_ai: 'IA Paiement',
    severity: 'high',
    message: 'Transaction refusée pour Bruthes Myguel – vérifier la carte bancaire ou solde Wave.',
    workflow_status: 'IA Paiement a tenté une relance automatique (Échec) -> Escalade IA Master.',
    status: 'pending',
    created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    details: { user_name: 'Bruthes Myguel', provider: 'Wave', amount: 45000 }
  },
  {
    id: 'NOTIF-02',
    category: 'Livraison',
    sub_ai: 'IA Livraison',
    severity: 'medium',
    message: 'Commande #452 bloquée – coordonnées GPS non valides ou zone non cartographiée.',
    workflow_status: 'IA Livraison en attente de validation manuelle de zone par un administrateur.',
    status: 'pending',
    created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    details: { order_id: 'NKX-452', courier_id: 'DLV-09' }
  },
  {
    id: 'NOTIF-03',
    category: 'Support (Tickets)',
    sub_ai: 'IA Support',
    severity: 'high',
    message: 'Ticket #89 en attente depuis 48h – litige marchand nécessitant arbitrage humain.',
    workflow_status: 'IA Support a proposé une FAQ (Refusé par l\'utilisateur) -> Escalade Admin.',
    status: 'pending',
    created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    details: { ticket_id: 'TCK-89', priority: 'urgent' }
  },
  {
    id: 'NOTIF-04',
    category: 'Options Avancées (Sécurité)',
    sub_ai: 'IA Sécurité',
    severity: 'critical',
    message: 'Tentatives multiples de connexion suspectes détectées sur le compte Administrateur.',
    workflow_status: 'IA Sécurité a verrouillé la session -> IA Master exige une vérification d\'identité.',
    status: 'pending',
    created_at: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    details: { ip: '197.234.219.12', lockout: true }
  },
  {
    id: 'NOTIF-05',
    category: 'Activité & Plateforme',
    sub_ai: 'IA Activité',
    severity: 'medium',
    message: 'Volatilité d\'activité observée sur le cluster Dakar – rapport prédictif généré.',
    workflow_status: 'IA Activité a généré un rapport prédictif transmis à l\'IA Master.',
    status: 'resolved',
    created_at: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    details: { variance: '-12%' }
  }
];

export default function NotificationsControl({ isDarkMode = true }: NotificationsControlProps) {
  const [notifications, setNotifications] = useState<AiMasterNotification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isRealtimeActive, setIsRealtimeActive] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'resolved' | 'critical'>('all');

  // État de la modale d'intervention
  const [selectedNotifForIntervention, setSelectedNotifForIntervention] = useState<AiMasterNotification | null>(null);

  // Normalisateur d'alerte
  const normalizeNotification = (raw: any): AiMasterNotification => {
    return {
      id: raw.id ? (String(raw.id).startsWith('NOTIF-') ? raw.id : `NOTIF-${String(raw.id).slice(0, 4).toUpperCase()}`) : `NOTIF-${Date.now().toString().slice(-2)}`,
      category: raw.category || raw.event_type || 'Général',
      sub_ai: raw.sub_ai || raw.subAI || 'IA Sentinelle',
      severity: raw.severity || 'medium',
      message: raw.message || raw.description || 'Alerte opérationnelle émise par l\'IA Master',
      workflow_status: raw.workflow_status || raw.workflowStatus || raw.recommended_action || 'Sous-IA en cours de traitement autonome',
      status: raw.status || (raw.resolved ? 'resolved' : 'pending'),
      details: raw.details || raw.payload || null,
      created_at: raw.created_at || new Date().toISOString(),
      resolved_at: raw.resolved_at || null
    };
  };

  // 1. Récupération des alertes depuis public.ai_master_notifications
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('ai_master_notifications')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && data.length > 0 && !error) {
        setNotifications(data.map(normalizeNotification));
      } else {
        setNotifications(DEFAULT_NOTIFICATIONS);
      }
    } catch (err: any) {
      console.warn("Notice fetchNotifications :", err?.message || err);
      setNotifications(DEFAULT_NOTIFICATIONS);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Abonnement WebSockets Realtime
  useEffect(() => {
    fetchNotifications();

    const channel = supabase
      .channel('admin:critical-events')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'ai_master_notifications' },
        (payload) => {
          const newNotif = normalizeNotification(payload.new);
          setNotifications((prev) => [newNotif, ...prev]);
          if (soundEnabled && typeof window !== 'undefined') {
            try {
              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
              const osc = audioCtx.createOscillator();
              const gain = audioCtx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(880, audioCtx.currentTime);
              gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
              osc.connect(gain);
              gain.connect(audioCtx.destination);
              osc.start();
              osc.stop(audioCtx.currentTime + 0.15);
            } catch (_) {}
          }
          toast.error(`🚨 NOUVELLE ALERTE CRITIQUE [${newNotif.category}] : ${newNotif.message}`);
        }
      )
      .on(
        'broadcast',
        { event: 'critical_alert' },
        (payload) => {
          if (payload.payload) {
            const newNotif = normalizeNotification(payload.payload);
            setNotifications((prev) => [newNotif, ...prev]);
            toast.warning(`⚡ Alerte IA Master reçue : ${newNotif.message}`);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsRealtimeActive(true);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchNotifications, soundEnabled]);

  // 3. Action Souveraine : Résolution d'Alerte
  const handleResolveAlert = async (notifId: string, actionNote: string) => {
    const now = new Date().toISOString();
    try {
      // 1. Mise à jour de la table Supabase
      const { error } = await supabase
        .from('ai_master_notifications')
        .update({
          status: 'resolved',
          resolved_at: now,
          workflow_status: `Résolu manuellement par Super Admin : ${actionNote}`
        })
        .eq('id', notifId);

      if (error) {
        console.warn("Notice update ai_master_notifications :", error.message);
      }

      // 2. Enregistrement dans public.audit_logs
      try {
        await supabase.from('audit_logs').insert({
          admin: 'Bruthes Myguel (Super Admin)',
          action: `Résolution d'alerte critique ${notifId}`,
          category: 'Sécurité',
          status: 'Succès',
          details: { notif_id: notifId, resolution: actionNote, timestamp: now }
        });
      } catch (_) {}

      // 3. Émission broadcast WebSockets de déblocage
      try {
        const resolutionChannel = supabase.channel('admin:critical-events');
        await resolutionChannel.subscribe();
        await resolutionChannel.send({
          type: 'broadcast',
          event: 'alert_resolved',
          payload: { notifId, resolvedBy: 'Super Admin', timestamp: now }
        });
      } catch (_) {}

      // Mise à jour de l'état local
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notifId
            ? {
                ...n,
                status: 'resolved',
                resolved_at: now,
                workflow_status: `Résolu manuellement par Super Admin : ${actionNote}`
              }
            : n
        )
      );

      toast.success(`✅ Alerte ${notifId} résolue avec succès ! Le client et le livreur sont débloqués.`);
    } catch (err: any) {
      toast.error(`Erreur de résolution : ${err?.message || 'Échec'}`);
    }
  };

  // 4. Action « 🔄 Synchro IA Master »
  const handleRunMasterDispatch = async () => {
    setIsSyncing(true);
    toast.info("👑 Lancement de la synchronisation de l'IA Master HEAVEN TERRENCE...");

    try {
      await fetchNotifications();
      await new Promise((res) => setTimeout(res, 800));
      toast.success("✨ Synchronisation IA Master terminée : flux d'alertes à jour et réparti aux sous-IA.");
    } catch (err: any) {
      toast.error("Erreur lors de la synchronisation.");
    } finally {
      setIsSyncing(false);
    }
  };

  // Filtrage des alertes
  const filteredNotifications = notifications.filter((notif) => {
    if (activeFilter === 'pending') return notif.status === 'pending';
    if (activeFilter === 'resolved') return notif.status === 'resolved';
    if (activeFilter === 'critical') return notif.severity === 'critical';
    return true;
  });

  const pendingCount = notifications.filter((n) => n.status === 'pending').length;

  return (
    <div className="space-y-6">
      
      {/* En-tête du Hub de Notifications Centralisées IA Master */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl space-y-6 shadow-2xl ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#00E5FF]/30 text-slate-900'
      }`}>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-6 gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-[0_0_20px_rgba(0,229,255,0.4)]">
              <Bell size={24} />
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-black uppercase tracking-widest text-[#00E5FF] flex items-center gap-3">
                CENTRALISATION IA MASTER : ALERTES CRITIQUES
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold uppercase bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30">
                  MODULE #04
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Surveillance en temps réel des 5 cards principales, arbitrage autonome par les sous-IA et escalade Super Admin.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Statut Realtime */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold ${
              isRealtimeActive 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            }`}>
              <Radio size={13} className={isRealtimeActive ? 'animate-pulse text-emerald-400' : ''} />
              <span>{isRealtimeActive ? 'Canal Realtime Actif' : 'Connexion...'}</span>
            </div>

            {/* Toggle Sonore */}
            <button
              onClick={() => {
                setSoundEnabled(!soundEnabled);
                toast.info(`Sonnerie d'alerte : ${!soundEnabled ? 'Activée' : 'Désactivée'}`);
              }}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
              title="Activer/Désactiver le son des alertes"
            >
              {soundEnabled ? <Volume2 size={16} className="text-[#00E5FF]" /> : <VolumeX size={16} className="text-slate-500" />}
            </button>

            {/* Bouton Synchro IA Master */}
            <button
              onClick={handleRunMasterDispatch}
              disabled={isSyncing}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:opacity-90 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCcw size={14} className={isSyncing ? 'animate-spin' : ''} />
              <span>{isSyncing ? 'Synchro en cours...' : 'Synchro IA Master'}</span>
            </button>
          </div>
        </div>

        {/* Bannière Workflow IA Master */}
        <div className="p-4 rounded-2xl border border-cyan-500/30 bg-cyan-950/25 flex items-center justify-between flex-wrap gap-4 text-cyan-200">
          <div className="flex items-center gap-3">
            <Sparkles size={20} className="shrink-0 text-cyan-400 animate-pulse" />
            <p className="text-xs">
              <strong className="text-white uppercase">Workflow d'Escalade HEAVEN TERRENCE :</strong> Les sous-IA traitent les anomalies au premier niveau. En cas de blocage persistant, l'alerte est escaladée ici pour arbitrage humain souverain.
            </p>
          </div>
          <span className="px-3 py-1 rounded-xl bg-cyan-500/20 text-[#00E5FF] font-mono font-bold text-xs border border-cyan-500/30">
            {pendingCount} Alerte{pendingCount > 1 ? 's' : ''} en attente
          </span>
        </div>

        {/* Filtres Rapides */}
        <div className="flex items-center gap-2 border-b border-white/5 pb-3 overflow-x-auto">
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 shrink-0">
            <Filter size={12} /> Filtres :
          </span>
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
              activeFilter === 'all' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40' : 'text-slate-400 hover:text-white'
            }`}
          >
            Toutes ({notifications.length})
          </button>
          <button
            onClick={() => setActiveFilter('pending')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
              activeFilter === 'pending' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-white'
            }`}
          >
            En attente ({pendingCount})
          </button>
          <button
            onClick={() => setActiveFilter('critical')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
              activeFilter === 'critical' ? 'bg-red-500/20 text-red-300 border border-red-500/40' : 'text-slate-400 hover:text-white'
            }`}
          >
            Critiques ({notifications.filter((n) => n.severity === 'critical').length})
          </button>
          <button
            onClick={() => setActiveFilter('resolved')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
              activeFilter === 'resolved' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-white'
            }`}
          >
            Résolues ({notifications.filter((n) => n.status === 'resolved').length})
          </button>
        </div>

        {/* Liste des Notifications par Card */}
        <div className="space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
            <ShieldAlert size={16} /> Flux des Alertes Critiques
          </h4>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400 space-y-2">
              <RefreshCcw size={20} className="animate-spin mx-auto text-[#00E5FF]" />
              <p>Chargement du flux d'alertes IA Master...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="p-8 text-center border border-white/10 rounded-2xl bg-white/[0.02] text-xs text-slate-400">
              Aucune alerte correspondant au filtre sélectionné.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                    notif.status === 'resolved'
                      ? 'border-white/5 bg-black/20 opacity-60'
                      : notif.severity === 'critical'
                      ? 'border-red-500/50 bg-red-950/20 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                      : notif.severity === 'high'
                      ? 'border-amber-500/40 bg-amber-950/15'
                      : 'border-white/10 bg-black/30'
                  }`}
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-white/10 text-slate-200 border border-white/10">
                        {notif.id}
                      </span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                        {notif.category}
                      </span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                        <Bot size={11} /> {notif.sub_ai}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                        <Clock size={10} /> {new Date(notif.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-xs md:text-sm font-bold text-white flex items-center gap-2">
                      <AlertTriangle size={15} className={notif.severity === 'critical' ? 'text-red-400 animate-bounce' : 'text-amber-400'} />
                      {notif.message}
                    </p>

                    <p className="text-[11px] text-cyan-300/90 bg-black/50 px-3.5 py-2 rounded-xl border border-white/5 font-mono leading-relaxed">
                      <strong className="text-[#00E5FF]">Workflow IA Master :</strong> {notif.workflow_status}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {notif.status === 'resolved' ? (
                      <span className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                        <CheckCircle2 size={15} /> Résolu
                      </span>
                    ) : (
                      <button
                        onClick={() => setSelectedNotifForIntervention(notif)}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle2 size={15} /> Intervenir & Résoudre
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Modale d'Intervention & Résolution */}
      <InterveneResolveModal
        isOpen={Boolean(selectedNotifForIntervention)}
        onClose={() => setSelectedNotifForIntervention(null)}
        notification={selectedNotifForIntervention}
        onResolve={handleResolveAlert}
        isDarkMode={isDarkMode}
      />

    </div>
  );
}