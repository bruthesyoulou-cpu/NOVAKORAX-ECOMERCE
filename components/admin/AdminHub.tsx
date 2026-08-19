'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Shield, FileText, Cpu, Bell, Activity, Network, Settings, Bot, Layers, KeyRound, Store, Truck, UserCheck, Eye, CheckCircle2, XCircle } from "lucide-react";

import RolesManagement from '@/components/admin/RolesManagement';
import AuditLogs from '@/components/admin/AuditLogs';
import SmartAutomation from '@/components/admin/SmartAutomation';
import NotificationsControl from '@/components/admin/NotificationsControl';
import RealtimeMonitoring from '@/components/admin/RealtimeMonitoring';
import ExternalIntegrations from '@/components/admin/ExternalIntegrations';
import GlobalSettings from '@/components/admin/GlobalSettings';
import KathAdminAI from '@/components/admin/KathAdminAI';
import HolographicDashboard from '@/components/admin/HolographicDashboard';

// Imports pour les modules Campagnes & Promos, Fondation FHT et Admin FHT (Blockchain, Gamification, Notifications)
import CampaignsPromosManager from '@/components/admin/CampaignsPromosManager';
import FHTFoundationManager from '@/components/admin/FHTFoundationManager';
import FoundationAdminBlockchain from '@/components/admin/FoundationAdminBlockchain';
import FoundationAdminGamification from '@/components/admin/FoundationAdminGamification';
import FoundationAdminNotifications from '@/components/admin/FoundationAdminNotifications';

// Import pour le module Sécurité de Nouvelle Génération
import AdvancedSecurityHub from '@/components/admin/AdvancedSecurityHub';

// Import pour le module IA Prédictive & Proactive
import PredictiveAIHub from '@/components/admin/PredictiveAIHub';

// Import pour le Korax Score & Karma Solidaire
import KoraxScoreKarmaHub from '@/components/market/KoraxScoreKarmaHub';

// Imports pour la Card Hub Vendeur (Validation Admin & Dashboard Vendeur)
import AdminHubVendeurView from '@/components/admin/AdminHubVendeurView';
import VendorDashboardTab from '@/components/admin/VendorDashboardTab';

// Import du Panel IA Master
import MasterAIPanel from '@/components/admin/ai-master/MasterAIPanel';

// Import de ton composant Profil
import AdminSuperHub from '@/components/admin/AdminSuperHub';

// Import de la 21ème Carte d'Accès Total Admin
import TotalAdminControlCard from '@/components/admin/TotalAdminControlCard';

// Imports pour Novakorax Delivery & Logistique FHT
import { 
  DeliveryMapTracker, 
  DeliveryStatsPanel, 
  FoundationDonationTracker, 
  DeliveryBillingReport, 
  DeliveryAIPreferences,
  SYSTEM_COURIERS 
} from '@/components/delivery';

// Import du panneau de synchronisation Admin Delivery
import DeliveryAdminSyncPanel from '@/components/delivery/DeliveryAdminSyncPanel';
import AdminSupabaseStockManager from '@/components/admin/AdminSupabaseStockManager';

type AdminHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onOpenPortal?: () => void;
};

// Type pour les livreurs en attente d'approbation (Card 22)
type PendingCourier = {
  email: string;
  idType: string;
  idImage: string;
  timestamp: number;
  status: 'pending' | 'approved' | 'rejected';
};

export default function AdminHub({ isDarkMode, onBack, onOpenPortal }: AdminHubProps) {
  const [activeAdminModule, setActiveAdminModule] = useState<number | null>(null);

  // État additionnel pour gérer les nouveaux modules Hub Vendeur Admin et IA Master
  const [activeCustomModule, setActiveCustomModule] = useState<string | null>(null);

  // État ajouté pour basculer vers le profil et ses sous-composants
  const [showUserProfileHub, setShowUserProfileHub] = useState<boolean>(false);

  // --- États pour la Card 22 (Réception et validation des identités livreurs) ---
  const [pendingCouriers, setPendingCouriers] = useState<PendingCourier[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    loadPendingCouriers();
    const interval = setInterval(loadPendingCouriers, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadPendingCouriers = () => {
    const stored = localStorage.getItem('novakorax_pending_couriers');
    if (stored) {
      try {
        setPendingCouriers(JSON.parse(stored));
      } catch (e) {
        console.error("Erreur de lecture des livreurs en attente", e);
      }
    } else {
      setPendingCouriers([]);
    }
  };

  const handleValidateCourier = (email: string, approve: boolean) => {
    const updated = pendingCouriers.map((courier) => {
      if (courier.email === email) {
        return { ...courier, status: approve ? ('approved' as const) : ('rejected' as const) };
      }
      return courier;
    });

    setPendingCouriers(updated);
    localStorage.setItem('novakorax_pending_couriers', JSON.stringify(updated));

    if (approve) {
      toast.success(`Livreur ${email} validé avec succès ! Accès aux tournées accordé.`);
    } else {
      toast.error(`Demande du livreur ${email} rejetée.`);
    }
  };

  const adminSections = [
    { id: 1, title: '1. Rôles & Permissions', icon: '🛡️', desc: 'Création de sous-rôles et attribution dynamique des accès.' },
    { id: 2, title: '2. Audit & Historique', icon: '📜', desc: 'Journal complet des actions admin et exportations PDF/CSV.' },
    { id: 3, title: '3. Automatisation', icon: '⚡', desc: 'Validation auto des vendeurs et déploiements programmés.' },
    { id: 4, title: '4. Notifications', icon: '🔔', desc: 'Paramétrage global des alertes, mode silencieux et filtrage IA.' },
    { id: 5, title: '5. Monitoring Live', icon: '📊', desc: 'Graphiques en temps réel sur les revenus et détection de fraudes.' },
    { id: 6, title: '6. Intégrations', icon: '🌐', desc: 'Connexion passerelles de paiement, logistique et API partenaires.' },
    { id: 7, title: '7. Paramètres Globaux', icon: '⚙️', desc: 'Contrôle du thème, textile animé et activation des modules.' },
    { id: 8, title: '8. IA KATH Admin', icon: '🤖', desc: 'Suggestions proactives et analyse prédictive des ventes.' },
    { id: 9, title: '9. Mode Holographique', icon: '✨', desc: 'Interface 3D translucide et Adaptive Mood dynamique.' },
    { id: 10, title: '10. Hub Vendeur (Validation)', icon: '🏪', desc: 'Supervision des demandes, workflow 48h et arbitrage IA Master.' },
    { id: 11, title: '11. Hub Vendeur (Dashboard)', icon: '📈', desc: 'Tableau de bord complet, statistiques, gamification et rollback admin.' },
    { id: 12, title: '12. Panel IA Master', icon: '🤖', desc: 'Supervision globale, renommage des sous-IA et orchestration multi-agents.' },
    { id: 13, title: '13. Campagnes & Promos', icon: '🏷️', desc: 'Création de codes promo exclusifs et synchronisation Market.' },
    { id: 14, title: '14. Fondation FHT', icon: '🤝', desc: 'Gestion des actions humanitaires et reversement des redevances.' },
    { id: 15, title: '15. IA Prédictive & Proactive', icon: '🔮', desc: 'Anticipation des ventes, stocks et neutralisation des menaces.' },
    { id: 16, title: '16. Blockchain FHT (Admin)', icon: '⛓️', desc: 'Registre public des blocs, minage de transactions et traçabilité.' },
    { id: 17, title: '17. Gamification FHT (Admin)', icon: '🏆', desc: 'Gestion du classement des donateurs et boutique de récompenses XP.' },
    { id: 18, title: '18. Notif. Impact FHT (Admin)', icon: '📡', desc: 'Diffusion en direct des alertes solidaires et supervision des flux.' },
    { id: 19, title: '19. Sécurité Avancée', icon: '🔐', desc: 'Biométrie, détection comportementale IA Master et mode Safe Admin.' },
    { id: 20, title: '20. Korax Score & Karma', icon: '✨', desc: 'Réputation IA Market, fiabilité et Karma solidaire FHT certifié.' },
    { id: 21, title: '21. Contrôle Total Admin', icon: '⚡', desc: 'Supervision globale absolue, lockdown d\'urgence et sécurité IA Master.' },
    { id: 22, title: '22. Novakorax Delivery', icon: '🚚', desc: 'Supervision des livreurs, tournées IA et micro-dons solidaires FHT.' },
    { id: 23, title: '23. Stocks & Commandes', icon: '📦', desc: 'Gestion en temps réel des stocks et suivi des paniers collaboratifs Supabase.' },
  ];

  return (
    <div className={`space-y-6 p-4 sm:p-6 transition-colors duration-500 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
      
      {/* Si le mode Profil/Sous-composants est actif, on l'affiche */}
      {showUserProfileHub ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <button
              onClick={() => setShowUserProfileHub(false)}
              className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isDarkMode ? 'border-orange-500/30 bg-orange-500/10 text-orange-400 hover:bg-orange-500/25' : 'border-orange-500/30 bg-orange-500/10 text-orange-600 hover:bg-orange-500/20'
              }`}
            >
              <ArrowLeft size={16} /> Retour au Control Center Admin
            </button>
            <span className="text-xs font-semibold text-orange-500">Hub Profils & 9 Composants</span>
          </div>
          
          <AdminSuperHub 
            isDarkMode={isDarkMode} 
            onBack={() => setShowUserProfileHub(false)} 
            isEditable={true} 
          />
        </div>
      ) : activeCustomModule !== null ? (
        /* Affichage des modules spécifiques (Hub Vendeur & IA Master) */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <button
              onClick={() => setActiveCustomModule(null)}
              className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isDarkMode ? 'border-orange-500/30 bg-orange-500/10 text-orange-400 hover:bg-orange-500/25' : 'border-orange-500/30 bg-orange-500/10 text-orange-600 hover:bg-orange-500/20'
              }`}
            >
              <ArrowLeft size={16} /> Retour à la grille Admin
            </button>
            <span className="text-xs font-semibold text-orange-500">
              {activeCustomModule === 'ai-master' ? 'Panel IA Master – Supervision Centrale' : 'Module Hub Vendeur – Contrôle Admin'}
            </span>
          </div>

          {activeCustomModule === 'validation' && <AdminHubVendeurView isDarkMode={isDarkMode} />}
          {activeCustomModule === 'dashboard' && <VendorDashboardTab isDarkMode={isDarkMode} />}
          {activeCustomModule === 'ai-master' && <MasterAIPanel isDarkMode={isDarkMode} />}
        </div>
      ) : (
        <>
          {/* En-tête principal si aucun module n'est ouvert */}
          {activeAdminModule === null && (
            <>
              <header className={`mb-8 sm:mb-10 border-b pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                isDarkMode ? 'border-orange-950/50' : 'border-orange-200'
              }`}>
                <div className="flex items-center gap-3 sm:gap-4">
                  <button 
                    onClick={onBack}
                    className={`group flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-300 hover:scale-110 cursor-pointer ${
                      isDarkMode ? 'border-orange-500/20 text-orange-400 hover:border-orange-500 hover:bg-orange-500/10' : 'border-orange-500/30 text-orange-600 hover:border-orange-500 hover:bg-orange-500/10'
                    }`}
                    title="Retour au Accueil"
                  >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
                  </button>
                  <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-widest text-orange-500">ADMIN CONTROL CENTER</h1>
                </div>

                {onOpenPortal && (
                  <button
                    onClick={onOpenPortal}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#FF7A00]/40 bg-[#FF7A00]/10 text-[#FF7A00] text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#FF7A00]/20 transition-all cursor-pointer shadow-[0_0_15px_rgba(255,122,0,0.2)]"
                  >
                    <KeyRound size={14} /> Portail Admin Sécurisé
                  </button>
                )}
              </header>

              {/* Grille des modules admin */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {adminSections.map((section) => (
                  <div
                    key={section.id}
                    onClick={() => {
                      if (section.id === 1) {
                        setShowUserProfileHub(true);
                        toast.success("Ouverture du profil et de ses 9 composants.");
                      } else if (section.id === 10) {
                        setActiveCustomModule('validation');
                        toast.success("Ouverture de la validation Hub Vendeur.");
                      } else if (section.id === 11) {
                        setActiveCustomModule('dashboard');
                        toast.success("Ouverture du dashboard Vendeur Admin.");
                      } else if (section.id === 12) {
                        setActiveCustomModule('ai-master');
                        toast.success("Ouverture du Panel IA Master.");
                      } else {
                        setActiveAdminModule(section.id);
                        toast.success(`Ouverture de : ${section.title}`);
                      }
                    }}
                    className={`p-5 rounded-2xl border backdrop-blur-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] shadow-sm ${
                      isDarkMode
                        ? 'bg-[#0A1F44]/60 border-white/10 hover:border-[#00E5FF]'
                        : 'bg-white/90 border-slate-200 hover:border-orange-500'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-xl">{section.icon}</span>
                      <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{section.title}</h4>
                    </div>
                    <p className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {section.desc}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Rendu dynamique du module sélectionné */}
          {activeAdminModule === 1 && <RolesManagement isDarkMode={isDarkMode} />}
          {activeAdminModule === 2 && <AuditLogs isDarkMode={isDarkMode} />}
          {activeAdminModule === 3 && <SmartAutomation isDarkMode={isDarkMode} />}
          {activeAdminModule === 4 && <NotificationsControl isDarkMode={isDarkMode} />}
          {activeAdminModule === 5 && <RealtimeMonitoring isDarkMode={isDarkMode} />}
          {activeAdminModule === 6 && <ExternalIntegrations isDarkMode={isDarkMode} />}
          {activeAdminModule === 7 && <GlobalSettings isDarkMode={isDarkMode} />}
          {activeAdminModule === 8 && <KathAdminAI isDarkMode={isDarkMode} />}
          {activeAdminModule === 9 && <HolographicDashboard isDarkMode={isDarkMode} />}
          {activeAdminModule === 13 && <CampaignsPromosManager isDarkMode={isDarkMode} />}
          {activeAdminModule === 14 && <FHTFoundationManager isDarkMode={isDarkMode} />}
          {activeAdminModule === 15 && <PredictiveAIHub isDarkMode={isDarkMode} />}
          {activeAdminModule === 16 && <FoundationAdminBlockchain isDarkMode={isDarkMode} />}
          {activeAdminModule === 17 && <FoundationAdminGamification isDarkMode={isDarkMode} />}
          {activeAdminModule === 18 && <FoundationAdminNotifications isDarkMode={isDarkMode} />}
          {activeAdminModule === 19 && <AdvancedSecurityHub isDarkMode={isDarkMode} />}
          {activeAdminModule === 20 && <KoraxScoreKarmaHub isDarkMode={isDarkMode} userName="Malonga Youlou" userType="vendeur" />}
          {activeAdminModule === 21 && <TotalAdminControlCard isDarkMode={isDarkMode} />}
          {activeAdminModule === 23 && <AdminSupabaseStockManager isDarkMode={isDarkMode} />}
          
          {/* Rendu du module 22 : Novakorax Delivery & Card 22 d'indentification interactive */}
          {activeAdminModule === 22 && (
            <div className="space-y-6 animate-fadeIn">
              {/* CARD 22 : ESPACE INTERACTIF DE RÉCEPTION DES ID DES LIVREURS */}
              <div className="p-6 rounded-3xl bg-[#0A1F44]/90 border border-cyan-500/35 backdrop-blur-xl space-y-6 shadow-[0_0_30px_rgba(0,229,255,0.15)]">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,229,255,0.3)]">
                      <UserCheck size={22} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-wider text-white">Card 22 • Validation Identités Livreurs</h3>
                      <p className="text-[10px] text-cyan-400 font-mono">Réception des dossiers d'identité & activation des comptes terrain</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono font-bold border border-cyan-500/30">
                    {pendingCouriers.filter(c => c.status === 'pending').length} en attente
                  </span>
                </div>

                <div className="space-y-3">
                  {pendingCouriers.length === 0 ? (
                    <div className="text-center py-10 space-y-2 bg-black/20 rounded-2xl border border-white/5">
                      <UserCheck size={32} className="mx-auto text-slate-500 animate-pulse" />
                      <p className="text-xs text-slate-400">Aucun livreur n'a soumis sa pièce d'identité pour le moment.</p>
                      <p className="text-[10px] text-cyan-400/80 font-mono">Les inscriptions de l'app livreur apparaîtront ici en temps réel.</p>
                    </div>
                  ) : (
                    pendingCouriers.map((courier) => (
                      <div key={courier.email} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-xl bg-white/5 border border-cyan-500/30 overflow-hidden flex items-center justify-center relative group cursor-pointer" onClick={() => setSelectedImage(courier.idImage)}>
                            {courier.idImage ? (
                              <>
                                <img src={courier.idImage} alt="ID" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Eye size={16} className="text-cyan-400" />
                                </div>
                              </>
                            ) : (
                              <FileText size={20} className="text-cyan-400" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">{courier.email}</span>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 uppercase font-bold">{courier.idType}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-mono">Reçu le : {new Date(courier.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                          {courier.status === 'pending' ? (
                            <>
                              <button
                                onClick={() => setSelectedImage(courier.idImage)}
                                className="px-3 py-2 rounded-xl bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                              >
                                <Eye size={14} /> Voir ID
                              </button>
                              <button
                                onClick={() => handleValidateCourier(courier.email, true)}
                                className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
                              >
                                <CheckCircle2 size={14} /> Valider
                              </button>
                              <button
                                onClick={() => handleValidateCourier(courier.email, false)}
                                className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                              >
                                <XCircle size={14} /> Rejeter
                              </button>
                            </>
                          ) : courier.status === 'approved' ? (
                            <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold border border-emerald-500/30 flex items-center gap-1.5">
                              <CheckCircle2 size={14} /> Validé (Actif)
                            </span>
                          ) : (
                            <span className="px-3.5 py-1.5 rounded-xl bg-red-500/20 text-red-400 text-xs font-mono font-bold border border-red-500/30 flex items-center gap-1.5">
                              <XCircle size={14} /> Rejeté
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                )}
                </div>
              </div>

              {/* MODAL D'AGRANDISSEMENT DE LA PIÈCE D'IDENTITÉ */}
              {selectedImage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn" onClick={() => setSelectedImage(null)}>
                  <div className="relative max-w-lg w-full p-5 rounded-3xl bg-[#0A1F44] border border-cyan-500/40 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center border-b border-white/10 pb-3">
                      <h4 className="text-xs font-black uppercase text-cyan-400 tracking-wider">Contrôle de la Pièce d'Identité</h4>
                      <button onClick={() => setSelectedImage(null)} className="p-1.5 rounded-xl bg-white/5 text-slate-400 hover:text-white cursor-pointer">
                        ✕
                      </button>
                    </div>
                    <div className="rounded-2xl overflow-hidden border border-cyan-500/30 bg-black p-2 flex justify-center">
                      <img src={selectedImage} alt="ID Zoom" className="max-h-[60vh] object-contain rounded-xl" />
                    </div>
                    <p className="text-[10px] text-slate-400 text-center font-mono">Vérifiez les informations officielles avant de valider l'accès du livreur.</p>
                  </div>
                </div>
              )}

              {/* Panneau de synchronisation en direct avec le Panel Admin et la Blockchain */}
              <DeliveryAdminSyncPanel isDarkMode={isDarkMode} />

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

          {/* Bouton de retour universel lorsqu'un module est ouvert */}
          {activeAdminModule !== null && (
            <div className="pt-4 flex justify-start">
              <button
                onClick={() => setActiveAdminModule(null)}
                className={`px-5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isDarkMode ? 'border-orange-500/30 bg-orange-500/10 text-orange-400 hover:bg-orange-500/20' : 'border-orange-500/30 bg-orange-500/10 text-orange-600 hover:bg-orange-500/20'
                }`}
              >
                <ArrowLeft size={16} /> Retour à la grille Admin
              </button>
            </div>
          )}
        </>
      )}

    </div>
  );
}