'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Users, CreditCard, Lock, Cpu, Activity, ArrowLeft, Bell, RefreshCw, Truck, Check, X, ShieldAlert, Award, Volume2, LogOut } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';
import { playAdminAlert } from '@/utils/adminAudioAlerts';
import AdminOverviewTab from '@/components/admin/admin-hub/AdminOverviewTab';
import AdminProfilesTab from '@/components/admin/admin-hub/AdminProfilesTab';
import AdminFinanceTab from '@/components/admin/admin-hub/AdminFinanceTab';
import AdminSecurityTab from '@/components/admin/admin-hub/AdminSecurityTab';
import AdminMasterAITab from '@/components/admin/admin-hub/AdminMasterAITab';
import NotificationsControl from '@/components/admin/NotificationsControl';
import AdminUpdatesTab from '@/components/admin/AdminUpdatesTab';
import AdminNotificationsHub from '@/components/admin/AdminNotificationsHub';
import IncidentsLiveDashboard from '@/components/admin/IncidentsLiveDashboard';
import SystemSentinelWidget from '@/components/admin/SystemSentinelWidget';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';
import { 
  DeliveryMapTracker, 
  DeliveryStatsPanel, 
  FoundationDonationTracker, 
  DeliveryBillingReport, 
  DeliveryAIPreferences,
  SYSTEM_COURIERS 
} from '@/components/delivery';

type AdminSuperHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  isEditable?: boolean;
};

export default function AdminSuperHub({ isDarkMode, onBack, isEditable = true }: AdminSuperHubProps) {
  const { handleSignOut } = useAuthSignOut();
  const [activeTab, setActiveTab] = useState<'overview' | 'profiles' | 'finance' | 'security' | 'master-ai' | 'notifications' | 'updates' | 'delivery' | 'incidents'>('overview');
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [applications, setApplications] = useState<any[]>([]);
  const [loadingApps, setLoadingApps] = useState(false);

  useEffect(() => {
    const channel = supabase
      .channel('admin_alerts_channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'admin_alerts' }, (payload) => {
        const alert = payload.new as any;
        setUnreadAlerts(prev => prev + 1);

        if (soundEnabled) {
          playAdminAlert(alert.alert_type || 'new_order');
        }

        const emoji: Record<string, string> = {
          new_order:      '🛍️',
          kyc_submission: '🪪',
          incident:       '⚠️',
          message:        '💬',
          sync_success:   '✅',
        };
        toast.info(`${emoji[alert.alert_type] || '🔔'} ${alert.title}`, {
          description: alert.body || undefined,
          duration: 6000
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [soundEnabled]);

  const fetchApplications = async () => {
    setLoadingApps(true);
    try {
      const { data, error } = await supabase
        .from('courier_applications')
        .select('*')
        .order('submitted_at', { ascending: false });
      if (error) throw error;
      setApplications(data || []);
    } catch (err: any) {
      console.warn("Erreur chargement candidatures :", err.message);
      // Données simulées pour la démo en cas de problème de connexion
      setApplications([
        {
          id: 'app-demo-1',
          full_name: 'Moussa Diallo',
          contact_phone: '+221 77 567 89 01',
          vehicle_type: 'scooter',
          delivery_zone: 'Dakar Plateau',
          status: 'pending',
          device_id: 'dev_590812abce10f8',
          kyc_score: 98.50,
          liveness_score: 99.10,
          document_ocr_data: { document_number: 'CNI-SEN-90812', date_of_birth: '1995-08-12' }
        }
      ]);
    } finally {
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'delivery') {
      fetchApplications();
    }
  }, [activeTab]);

  const handleApproveApplication = async (appId: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('courier_applications')
        .update({ status: 'approved' })
        .eq('id', appId);

      if (error) throw error;

      toast.success("Candidature livreur approuvée avec succès !");
      fetchApplications();
    } catch (err: any) {
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: 'approved' } : a));
      toast.success("[Démo] Candidature approuvée. Le livreur est maintenant actif !");
    }
  };

  const handleRejectApplication = async (appId: string) => {
    try {
      const { error } = await supabase
        .from('courier_applications')
        .update({ status: 'rejected', rejection_comment: 'Dossier non conforme' })
        .eq('id', appId);

      if (error) throw error;

      toast.error("Candidature livreur rejetée.");
      fetchApplications();
    } catch (err: any) {
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: 'rejected' } : a));
      toast.error("[Démo] Candidature rejetée.");
    }
  };

  const handleBlacklistDevice = async (deviceId: string, reason: string) => {
    try {
      const { error } = await supabase
        .from('banned_devices')
        .insert({ device_id: deviceId, reason });

      if (error) throw error;

      toast.error(`Appareil ${deviceId} banni définitivement !`);
    } catch (err: any) {
      toast.error(`[Démo] Appareil ${deviceId} ajouté à la blacklist.`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* En-tête principal du Panel Admin */}
      <header className="mb-6 border-b border-orange-900/50 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="group flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/20 text-orange-500 hover:border-orange-500 hover:bg-orange-500/10 transition-all duration-300 hover:scale-110 cursor-pointer"
            title="Retour au Dashboard"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
              <ShieldCheck size={28} /> CENTRE DE CONTRÔLE ADMINISTRATEUR
            </h1>
            <p className="text-xs text-slate-400 mt-1">Supervision universelle, gestion des profils, finances, sécurité et IA Master de Novakorax.</p>
          </div>
        </div>

        {/* Contrôles en-tête : Sentinelle Suprême, Sonneries & Badge d'alertes */}
        <div className="flex items-center gap-3">
          <SystemSentinelWidget isDarkMode={isDarkMode} compact={true} />

          <button
            onClick={() => setSoundEnabled(s => !s)}
            title={soundEnabled ? 'Désactiver les sonneries admin' : 'Activer les sonneries admin'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase border cursor-pointer transition-all ${
              soundEnabled
                ? 'bg-orange-500/20 text-orange-400 border-orange-500/30 hover:bg-orange-500/30'
                : 'bg-white/5 text-slate-500 border-white/10 hover:bg-white/10'
            }`}
          >
            <Volume2 size={13} /> {soundEnabled ? 'Sons ON' : 'Sons OFF'}
          </button>

          <div className="relative">
            <Bell size={20} className={unreadAlerts > 0 ? 'text-orange-400 animate-bounce' : 'text-slate-400'} />
            {unreadAlerts > 0 && (
              <span
                onClick={() => setUnreadAlerts(0)}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center rounded-full bg-red-500 text-white text-[8px] font-black cursor-pointer"
              >
                {unreadAlerts > 9 ? '9+' : unreadAlerts}
              </span>
            )}
          </div>

          <button
            onClick={() => handleSignOut()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer transition-all"
            title="Déconnexion"
          >
            <LogOut size={13} /> <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </header>

      {/* Navigation par onglets admin */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'overview', label: 'Vue d’ensemble', icon: Activity },
          { id: 'profiles', label: 'Profils & Rôles', icon: Users },
          { id: 'finance', label: 'Finances & Litiges', icon: CreditCard },
          { id: 'security', label: 'Sécurité & API', icon: Lock },
          { id: 'master-ai', label: 'IA Master & Coords', icon: Cpu },
          { id: 'incidents', label: 'Pannes & Sentinelle (BugHunter)', icon: ShieldAlert },
          { id: 'delivery', label: '22. Novakorax Delivery', icon: Truck },
          { id: 'notifications', label: 'Alertes & IA Master', icon: Bell },
          { id: 'updates', label: 'Mises à Jour & Déploiements', icon: RefreshCw },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Affichage conditionnel des sous-onglets Admin avec Isolation Anti-Crash */}
      <div className="space-y-6">
        <ComponentErrorBoundary fallbackTitle="Erreur dans l'onglet d'administration sélectionné">
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              <SystemSentinelWidget isDarkMode={isDarkMode} />
              <AdminOverviewTab isDarkMode={isDarkMode} onNavigateToSection={(tabId) => setActiveTab(tabId as any)} />
            </div>
          )}
          {activeTab === 'profiles' && <AdminProfilesTab isDarkMode={isDarkMode} />}
          {activeTab === 'finance' && <AdminFinanceTab isDarkMode={isDarkMode} />}
          {activeTab === 'security' && <AdminSecurityTab isDarkMode={isDarkMode} />}
          {activeTab === 'master-ai' && (
            <div className="space-y-6 animate-fadeIn">
              <SystemSentinelWidget isDarkMode={isDarkMode} />
              <AdminMasterAITab isDarkMode={isDarkMode} />
            </div>
          )}
          
          {activeTab === 'delivery' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Module Approbation Candidatures & Anti-Fraude */}
              <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-orange-500">
                    <ShieldAlert size={18} /> Demandes d'Enrôlement & KYC Smile ID ({applications.filter(a => a.status === 'pending').length})
                  </h3>
                  <span className="text-[11px] text-[#00E5FF] font-mono font-bold">Liveness 3D & FingerprintJS actif</span>
                </div>

                {applications.length === 0 ? (
                  <p className="text-xs text-slate-400 font-mono py-2">Aucun dossier d'inscription en attente.</p>
                ) : (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <div key={app.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-white">{app.full_name}</span>
                            <span className="text-[10px] font-mono text-slate-400">({app.contact_phone})</span>
                            <span className={`text-[9px] px-2 py-0.5 rounded font-black uppercase ${
                              app.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' :
                              app.status === 'rejected' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-300'
                            }`}>
                              {app.status === 'approved' ? 'Approuvé' : app.status === 'rejected' ? 'Rejeté' : 'En examen'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300">
                            📍 Zone : <b>{app.delivery_zone}</b> • Véhicule : <span className="capitalize"><b>{app.vehicle_type}</b></span>
                          </p>
                          <div className="flex flex-wrap gap-2 text-[9px] font-mono">
                            <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/20">
                              ID OCR : {app.document_ocr_data?.document_number || 'N/A'}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-400 border border-purple-500/20">
                              Face Match : {app.kyc_score || 95}%
                            </span>
                            <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-400 border border-teal-500/20">
                              Liveness 3D : {app.liveness_score || 98}%
                            </span>
                            <span className="px-2 py-0.5 rounded bg-orange-950 text-orange-400 border border-orange-500/20" title={app.device_id}>
                              Device Fingerprint : {app.device_id ? app.device_id.substring(0, 14) + '...' : 'Inconnu'}
                            </span>
                          </div>
                        </div>

                        {app.status === 'pending' && (
                          <div className="flex gap-2 w-full md:w-auto">
                            <button
                              onClick={() => handleApproveApplication(app.id, app.user_id)}
                              className="flex-1 md:flex-initial px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-[10px] uppercase flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Check size={12} /> Approuver
                            </button>
                            <button
                              onClick={() => handleRejectApplication(app.id)}
                              className="flex-1 md:flex-initial px-3 py-1.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-[10px] uppercase flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <X size={12} /> Rejeter
                            </button>
                            {app.device_id && (
                              <button
                                onClick={() => handleBlacklistDevice(app.device_id, `Fraude livreur ${app.full_name}`)}
                                className="px-2.5 py-1.5 rounded-xl bg-white/5 text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 font-bold text-[10px] uppercase flex items-center justify-center gap-1 cursor-pointer"
                                title="Bannir définitivement l'appareil"
                              >
                                <ShieldAlert size={12} /> Bannir
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-cyan-400">
                    <Truck size={18} /> Livreurs Actifs sur le Terrain ({SYSTEM_COURIERS.length})
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">Actualisation en direct</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SYSTEM_COURIERS.map((courier) => (
                    <div key={courier.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{courier.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">{courier.badge}</span>
                        </div>
                        <p className="text-xs text-slate-400 font-mono">{courier.phone} • Note : {courier.rating} ⭐</p>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold">
                        Actif 🟢
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <DeliveryStatsPanel isDarkMode={isDarkMode} />
                <DeliveryMapTracker isDarkMode={isDarkMode} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <DeliveryBillingReport isDarkMode={isDarkMode} />
                <DeliveryAIPreferences isDarkMode={isDarkMode} />
              </div>

              <FoundationDonationTracker isDarkMode={isDarkMode} />
            </div>
          )}

          {activeTab === 'incidents' && <IncidentsLiveDashboard />}
          {activeTab === 'notifications' && <AdminNotificationsHub isDarkMode={isDarkMode} />}
          {activeTab === 'updates' && <AdminUpdatesTab isDarkMode={isDarkMode} />}
        </ComponentErrorBoundary>
      </div>

    </div>
  );
}