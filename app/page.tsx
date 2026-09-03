'use client';
/**
 * 🔒 CLAUSE DE VERROUILLAGE STRICT DU DESIGN SYSTEM HAUT STANDING - NOVAKORAX
 * DIRECTIVE : INTERDICTION FORMELLE DE MODIFIER OU RÉGRESSER LA DISPOSITION PLEINE LARGEUR,
 * LA HIÉRARCHIE DES COMPOSANTS OU LES BORDURES GLASSMORPHISM SANS L'AUTORISATION EXPLICITE DU PROPRIÉTAIRE.
 */

import MarketHub from '@/components/market/MarketHub';
import { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'sonner';
import { Lock, X, ArrowRight, ArrowLeft, BarChart3, Package, RefreshCw, CreditCard, Settings, Moon, Sun, LogOut, Layers, Menu, Store, ShoppingBag, Video, Heart, ShieldCheck, Camera, ShieldAlert, Star } from 'lucide-react';
import ProfileHub from '@/components/ProfileHub';
import AdminPortal from '@/components/admin/AdminPortal';
import AdminHub from '@/components/admin/AdminHub';

// Imports des composants admin pour la barre latérale
import VendorsManagement from '@/components/admin/VendorsManagement';
import AppUpdates from '@/components/admin/AppUpdates';
import SubscriptionsPayments from '@/components/admin/SubscriptionsPayments';
import SystemSettings from '@/components/admin/SystemSettings';
import SystemThemeManager from '@/components/admin/SystemThemeManager';
import VendorReviewsManager from '@/components/admin/VendorReviewsManager';
import OfficialStoreAdminManager from '@/components/admin/OfficialStoreAdminManager';
import FoundationAdminManager from '@/components/admin/FoundationAdminManager';

// Import du gestionnaire de promos admin sécurisé (uniquement pour l'Admin)
import AdminPromoManager from '@/components/market/promo/AdminPromoManager';

// Import de la Card Hub Vendeur (Portail Vendeur + Gestion de Boutique & Privilèges)
import HubVendeurCard from '@/components/HubVendeurCard';

// Imports pour enrichir le Market avec le Catalogue, Dashboard Pro, Fil Multimédia, Panier, Avis, Vue Boutique et Recherche Intelligente
import MarketCatalog from '@/components/market/official/MarketCatalog';
import VendorDashboard from '@/components/market/pro/VendorDashboard';
import MultimediaFeed from '@/components/market/media/MultimediaFeed';
import ShareSmartCartModal from '@/components/market/shared/ShareSmartCartModal';
import MarketReviewsHub from '@/components/market/MarketReviewsHub';
import StoreFrontView from '@/components/market/StoreFrontView';
import SearchMarketBar from '@/components/market/shared/SearchMarketBar';

// Import du Hub Avancé & Social
import AdvancedMarketHub from '@/components/AdvancedMarketHub';

// Import du Hub de la Fondation HT (Heaven Terrence Foundation)
import FoundationHub from '@/components/foundation/FoundationHub';

// Import du Hub de la Passerelle Don / Market
import DonationHub from '@/components/market/donation/DonationHub';

// NOUVEAUX MODULES NOVAKORAX
import LiveDonationBridge from '@/components/market/media/LiveDonationBridge';
import GlobalAdminReport from '@/components/admin/GlobalAdminReport';
import KoraxScoreCard from '@/components/korax/KoraxScoreCard';
import InStreamShoppingReels from '@/components/market/media/InStreamShoppingReels';
import AIMediaModerator from '@/components/market/media/AIMediaModerator';
import ARVirtualFitting from '@/components/market/media/ARVirtualFitting';

// Import du Dashboard Unifié par Rôle
import MainDashboardHub from '@/components/MainDashboardHub';

// Import du Context Global des Paramètres
import { useGlobalSettings } from '@/components/profile/settings/GlobalAppSettingsContext';
import { usePlatformEmergencyLock } from '@/hooks/usePlatformEmergencyLock';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';

// Nouveaux imports pour raccourcis clavier et palette de commandes
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import CommandPalette from '@/components/ui/CommandPalette';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminEmergencyKillSwitch from '@/components/admin/AdminEmergencyKillSwitch';


import { useTranslation } from '@/providers/GlobalAppProvider';

export default function HomePage() {
  const { handleSignOut } = useAuthSignOut();
  const { isEmergencyLocked } = usePlatformEmergencyLock();
  const globalSettings = useGlobalSettings() as any;
  const isDarkMode = globalSettings?.isDarkMode ?? true;
  const toggleTheme = globalSettings?.toggleDarkMode ?? (() => {});
  const { t } = useTranslation();

  // ✅ Accentuation réactive : se met à jour au clic sans rechargement de page
  const [accentColorHex, setAccentColorHex] = useState<string>(
    typeof window !== 'undefined'
      ? (localStorage.getItem('nkx_accent_color') || globalSettings?.accentColor || '#00F0FF')
      : '#00F0FF'
  );

  useEffect(() => {
    // Sync initiale depuis localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nkx_accent_color');
      if (saved) setAccentColorHex(saved);
    }
    // Écoute des changements de couleur en temps réel (depuis AccentColorPicker & GlobalSettings)
    const onAccentChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setAccentColorHex(detail);
    };
    window.addEventListener('nkx-accent-changed',       onAccentChange);
    window.addEventListener('nkx_accent_color_changed', onAccentChange);
    window.addEventListener('novakorax_accent_changed', onAccentChange);
    return () => {
      window.removeEventListener('nkx-accent-changed',       onAccentChange);
      window.removeEventListener('nkx_accent_color_changed', onAccentChange);
      window.removeEventListener('novakorax_accent_changed', onAccentChange);
    };
  }, []);

  const [activeSection, setActiveSection] = useState<'home' | 'profile' | 'admin' | 'portal' | 'market' | 'foundation' | 'vendor'>('home');
  
  const [adminView, setAdminView] = useState<'dashboard' | 'modules'>('dashboard');
  const [activeAdminTab, setActiveAdminTab] = useState<'stats' | 'vendors' | 'promos' | 'moderation' | 'reviews' | 'official_store' | 'foundation_admin' | 'updates' | 'subscriptions' | 'settings'>('stats');
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('');

  const [marketTab, setMarketTab] = useState<'official' | 'pro' | 'media' | 'donation' | 'reviews'>('official');
  const [selectedStore, setSelectedStore] = useState<{ name: string; isOfficial: boolean } | null>(null);
  const [isSmartCartOpen, setIsSmartCartOpen] = useState<boolean>(false);

  const [dynamicPlatformName, setDynamicPlatformName] = useState<string>('NOVAKORAX');
  const [isAppInMaintenance, setIsAppInMaintenance] = useState<boolean>(false);

  // --- ÉTATS & REFS GESTE SECRET ADMIN (DOUBLE/TRIPLE CLIC LOGO) ---
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleLogoClick = () => {
    clickCountRef.current += 1;

    if (clickCountRef.current >= 2) {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickCountRef.current = 0;
      toast.success("🔐 Accès Secret Admin ! Redirection vers le Super Hub Admin...");
      if (typeof window !== 'undefined') {
        window.location.href = '/admin/super-hub';
      }
      return;
    }

    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 400);
  };

  // --- ÉTATS RACCOURCIS CLAVIER & COMMAND PALETTE ---
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isAdminUser, setIsAdminUser] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // Synchronisation de la session et initialisation sécurisée
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let session = localStorage.getItem('novakorax_user_session');
    if (!session) {
      // Session par défaut pour éviter tout blocage ou boucle d'enfer sur /login
      const defaultSession = { email: 'client@novakorax.com', name: 'Acheteur Novakorax', role: 'client' };
      localStorage.setItem('novakorax_user_session', JSON.stringify(defaultSession));
      session = JSON.stringify(defaultSession);
    }

    try {
      const parsed = JSON.parse(session);
      setIsAdminUser(
        parsed.email?.includes('admin') ||
        parsed.role === 'admin' ||
        localStorage.getItem('novakorax_admin_unlocked') === 'true'
      );
      setIsAuthenticated(true);
    } catch (e) {
      setIsAuthenticated(true);
    }
  }, [activeSection]);

  // Enregistrement des raccourcis clavier globaux
  useKeyboardShortcuts({
    onToggleCommandPalette: () => setIsCommandPaletteOpen((prev) => !prev),
    onToggleCart: () => setIsSmartCartOpen((prev) => !prev),
    onToggleTheme: () => toggleTheme(),
    onCloseAll: () => {
      setIsSmartCartOpen(false);
      setIsCommandPaletteOpen(false);
      setIsMobileMenuOpen(false);
      setShowPasswordModal(false);
    },
    onToggleAdmin: () => {
      setActiveSection((prev) => (prev === 'admin' ? 'home' : 'admin'));
      toast.success("⌨️ Basculement rapide d'espace exécuté via raccourci !");
    },
    isAdmin: isAdminUser,
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    const loadAdminTheme = () => {
      const customName = localStorage.getItem('novakorax_platform_name');
      const maintenance = localStorage.getItem('novakorax_maintenance_mode');

      if (customName) setDynamicPlatformName(customName);
      if (maintenance) setIsAppInMaintenance(JSON.parse(maintenance));
    };

    loadAdminTheme();

    window.addEventListener('storage', loadAdminTheme);
    return () => window.removeEventListener('storage', loadAdminTheme);
  }, [isDarkMode]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPass = adminPassword.trim();
    if (cleanPass === 'novakorax2026' || cleanPass === 'novakorax_secure_admin_2026') {
      setActiveSection('admin');
      setAdminView('modules');
      setShowPasswordModal(false);
      setAdminPassword('');
      toast.success("🔐 Accès administrateur autorisé !");
    } else {
      toast.error("Mot de passe administrateur incorrect !");
    }
  };

  const navigateTo = (section: 'profile' | 'portal' | 'market' | 'foundation' | 'vendor') => {
    setActiveSection(section);
    setSelectedStore(null);
  };

  const adminMenuItems = [
    { id: 'stats', label: 'Rapport Global & Stats', icon: BarChart3 },
    { id: 'vendors', label: 'Gestion des Vendeurs', icon: Package },
    { id: 'promos', label: 'Gestion des Campagnes & Promos', icon: Layers },
    { id: 'moderation', label: 'Modération IA Médias', icon: ShieldCheck },
    { id: 'reviews', label: 'Notes & Avis Clients', icon: Star },
    { id: 'official_store', label: 'Boutique Officielle Admin', icon: Store },
    { id: 'foundation_admin', label: 'Panel Fondation FHT', icon: Heart },
    { id: 'updates', label: "Mises à jour de l'app", icon: RefreshCw },
    { id: 'subscriptions', label: 'Souscriptions & Paiements', icon: CreditCard },
    { id: 'settings', label: 'Paramètres Système & Thème', icon: Settings },
  ];

  if (isAuthenticated !== true) {
    return null;
  }

  if (isEmergencyLocked && activeSection !== 'admin' && activeSection !== 'portal') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-rose-950 text-white text-center space-y-6 animate-fadeIn select-none">
        <div className="p-5 rounded-3xl bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-bounce shadow-[0_0_30px_rgba(244,63,94,0.3)]">
          <ShieldAlert size={50} />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-black uppercase tracking-wider text-rose-400">ARRÊT D'URGENCE GLOBAL ACTIF</h1>
          <p className="text-sm font-semibold text-rose-300">PLATFORM TEMPORARILY FROZEN BY SECURITY</p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            La plateforme {dynamicPlatformName} a été temporairement figée par la sécurité suite à un signal critique (Kill Switch). Les transactions et les accès sont gelés jusqu'à nouvel ordre.
          </p>
        </div>
        <div className="text-[10px] font-mono text-rose-400/70 bg-rose-950/60 px-4 py-2 rounded-xl border border-rose-900/50">
          Statut : En attente de l'intervention de l'administrateur
        </div>
      </main>
    );
  }

  if (isAppInMaintenance && activeSection !== 'admin' && activeSection !== 'portal') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#0A1F44] text-white text-center space-y-4">
        <div className="p-4 rounded-3xl bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse">
          <ShieldAlert size={40} />
        </div>
        <h1 className="text-3xl font-black uppercase tracking-wider">Plateforme en Maintenance</h1>
        <p className="text-xs text-slate-400 max-w-md">
          {dynamicPlatformName} fait peau neuve. Nos équipes déploient les dernières optimisations de l'IA Master. De retour très vite !
        </p>
      </main>
    );
  }

  return (
    <main className={`relative min-w-0 w-full max-w-full min-h-screen-dvh flex flex-col justify-between overflow-x-hidden transition-colors duration-700 ${
      isDarkMode ? 'bg-[#090D16] text-[#F3F4F6]' : 'bg-[#F8FAFC] text-[#1E293B]'
    }`}>
      


      <ShareSmartCartModal 
        isOpen={isSmartCartOpen} 
        onClose={() => setIsSmartCartOpen(false)} 
        isDarkMode={isDarkMode} 
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        isDarkMode={isDarkMode}
        isAdmin={isAdminUser}
        onToggleTheme={toggleTheme}
        onOpenCart={() => setIsSmartCartOpen(true)}
        onNavigate={(section) => {
          if (section === 'home' || section === 'admin' || section === 'profile' || section === 'vendor' || section === 'market' || section === 'foundation' || section === 'portal') {
            setActiveSection(section as any);
          }
        }}
      />


      {activeSection === 'admin' ? (
        <div className={`fixed inset-0 z-50 flex flex-col md:flex-row ${isDarkMode ? 'bg-[#0A1F44] text-white' : 'bg-[#F8FAFC] text-slate-900'}`}>
          
          <AdminSidebar
            activeTab={activeAdminTab}
            onTabChange={(tabId) => {
              setAdminView('dashboard');
              setActiveAdminTab(tabId);
            }}
            isDarkMode={isDarkMode}
            onBack={() => setActiveSection('home')}
            accentColorHex={accentColorHex}
          />

          <main className="flex-1 p-6 md:p-12 overflow-y-auto">
            {adminView === 'modules' ? (
              <AdminHub 
                isDarkMode={isDarkMode} 
                onBack={() => setAdminView('dashboard')} 
                onOpenPortal={() => setActiveSection('portal')} 
              />
            ) : (
              <>
                {activeAdminTab === 'stats' && <GlobalAdminReport isDarkMode={isDarkMode} />}
                {activeAdminTab === 'vendors' && <VendorsManagement isDarkMode={isDarkMode} />}
                {activeAdminTab === 'promos' && <AdminPromoManager isDarkMode={isDarkMode} />}
                {activeAdminTab === 'moderation' && <AIMediaModerator isDarkMode={isDarkMode} />}
                {activeAdminTab === 'reviews' && <VendorReviewsManager isDarkMode={isDarkMode} />}
                {activeAdminTab === 'official_store' && <OfficialStoreAdminManager isDarkMode={isDarkMode} />}
                {activeAdminTab === 'foundation_admin' && <FoundationAdminManager isDarkMode={isDarkMode} />}
                {activeAdminTab === 'updates' && <AppUpdates isDarkMode={isDarkMode} />}
                {activeAdminTab === 'subscriptions' && <SubscriptionsPayments isDarkMode={isDarkMode} />}
                
                {activeAdminTab === 'settings' && (
                  <div className="space-y-8">
                    <SystemSettings isDarkMode={isDarkMode} />
                    <SystemThemeManager isDarkMode={isDarkMode} />
                  </div>
                )}
              </>
            )}
          </main>

          <AdminEmergencyKillSwitch isDarkMode={isDarkMode} />
        </div>
      ) : (
        <>
          <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />

          {showPasswordModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fadeIn">
              <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-6 relative ${
                isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
              }`}>
                <button 
                  onClick={() => setShowPasswordModal(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={20} />
                </button>

                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-2xl bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30">
                    <Lock size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold uppercase tracking-wider">Sécurité Admin Rapide</h3>
                    <p className="text-xs text-slate-400">Entrez le mot de passe secret Novakorax</p>
                  </div>
                </div>

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <input
                    type="password"
                    placeholder="Mot de passe administrateur..."
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    autoFocus
                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-sm text-white focus:border-[#00E5FF] outline-none font-mono"
                  />
                  <button
                    type="submit"
                    style={{ backgroundColor: accentColorHex }}
                    className="w-full py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Valider l'accès</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              </div>
            </div>
          )}

          <div className="relative z-10 w-full flex-1 flex flex-col">
            {activeSection === 'profile' ? (
              <ProfileHub isDarkMode={isDarkMode} onBack={() => setActiveSection('home')} />
            ) : activeSection === 'vendor' ? (
              <div className="space-y-4 p-6 w-full">
                <div className="flex items-center justify-between">
                  <button onClick={() => setActiveSection('home')} className="text-xs px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer font-bold transition-all text-white">← Retour au Hub</button>
                  <button
                    onClick={() => handleSignOut()}
                    className="px-3.5 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 font-bold text-xs uppercase flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Déconnexion"
                  >
                    <LogOut size={14} /> Déconnexion
                  </button>
                </div>
                <HubVendeurCard isDarkMode={isDarkMode} />
              </div>
            ) : activeSection === 'market' ? (
              <div className="space-y-6 animate-fadeIn w-full p-6">
                
                <header className="mb-6 border-b border-[#00E5FF]/30 pb-6 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => { setActiveSection('home'); setSelectedStore(null); }}
                      className="group flex items-center justify-center w-10 h-10 rounded-full border border-[#00E5FF]/30 text-[#00E5FF] hover:border-[#00E5FF] hover:bg-[#00E5FF]/10 transition-all duration-300 hover:scale-110 cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.2)]"
                      title="Retour au Hub"
                    >
                      <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
                    </button>
                    <div onClick={handleLogoClick} className="cursor-pointer select-none group" title="Double-cliquez pour l'Accès Secret Admin">
                      <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white group-hover:text-[#00E5FF] transition-colors">Espace Market {dynamicPlatformName}</h2>
                      <p className="text-[11px] text-slate-400">Recherche intelligente, Catalogue officiel, Pro & Fil Social</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => { setActiveSection('admin'); setAdminView('modules'); }}
                      className="text-xs px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-[#00E5FF] text-white font-black cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5 hover:scale-105 transition-all"
                      title="Ouvrir le Panel Administrateur Complet"
                    >
                      <Lock size={14} /> Panel Admin
                    </button>
                    <button 
                      onClick={() => setIsSmartCartOpen(true)}
                      style={{ backgroundColor: accentColorHex }}
                      className="text-xs px-4 py-2.5 rounded-xl text-slate-950 font-black cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5"
                    >
                      <ShoppingBag size={14} /> Panier
                    </button>
                    <button
                      onClick={() => handleSignOut()}
                      className="px-3 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 font-bold text-xs uppercase flex items-center gap-1.5 transition-all cursor-pointer"
                      title={t('nav_logout')}
                    >
                      <LogOut size={14} /> {t('nav_logout')}
                    </button>
                  </div>
                </header>

                <SearchMarketBar isDarkMode={isDarkMode} onSelectShop={(shopId) => { toast.success('Boutique sélectionnée : ' + shopId); }} />

                {selectedStore ? (
                  <StoreFrontView 
                    isDarkMode={isDarkMode} 
                    storeName={selectedStore.name} 
                    isOfficial={selectedStore.isOfficial} 
                    onBack={() => setSelectedStore(null)} 
                  />
                ) : (
                  <>
                    <div className="flex flex-wrap p-1 rounded-2xl bg-black/30 border border-white/10 w-full max-w-4xl mx-auto">
                      <button
                        onClick={() => { setMarketTab('official'); }}
                        style={marketTab === 'official' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'official' ? 'shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <ShoppingBag size={14} /> Officiel
                      </button>
                      <button
                        onClick={() => { setMarketTab('pro'); }}
                        style={marketTab === 'pro' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'pro' ? 'shadow-[0_0_15px_rgba(255,122,0,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Store size={14} /> Pro
                      </button>
                      <button
                        onClick={() => { setMarketTab('media'); }}
                        style={marketTab === 'media' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'media' ? 'shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Video size={14} /> Fil Social
                      </button>
                      <button
                        onClick={() => { setMarketTab('donation'); }}
                        style={marketTab === 'donation' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'donation' ? 'shadow-[0_0_15px_rgba(255,122,0,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Heart size={14} className="fill-current" /> Dons IA
                      </button>
                      <button
                        onClick={() => { setMarketTab('reviews'); }}
                        style={marketTab === 'reviews' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'reviews' ? 'shadow-[0_0_15px_rgba(255,191,0,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Star size={14} className="fill-current" /> Avis
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-between gap-4 w-full">
                      <div>
                        <h4 className="text-xs font-bold uppercase text-[#00E5FF]">Raccourci Boutiques Partenaires</h4>
                        <p className="text-[11px] text-slate-300">Cliquez sur une boutique pour afficher son catalogue complet et ses suggestions IA :</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button 
                          onClick={() => { setSelectedStore({ name: `${dynamicPlatformName} Official Flagship`, isOfficial: true }); }}
                          className="px-3.5 py-2 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-bold uppercase cursor-pointer hover:bg-[#00E5FF]/30"
                        >
                          👑 {dynamicPlatformName} Official
                        </button>
                        <button 
                          onClick={() => { setSelectedStore({ name: "Pro Store : CyberStreet Wear", isOfficial: false }); }}
                          className="px-3.5 py-2 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/40 text-[#FF7A00] text-xs font-bold uppercase cursor-pointer hover:bg-[#FF7A00]/30"
                        >
                          🏪 CyberStreet Wear (Pro)
                        </button>
                      </div>
                    </div>

                    <div className="pt-4 w-full">
                      {marketTab === 'official' ? (
                        <MarketCatalog isDarkMode={isDarkMode} />
                      ) : marketTab === 'pro' ? (
                        <VendorDashboard isDarkMode={isDarkMode} />
                      ) : marketTab === 'media' ? (
                        <div className="space-y-8 w-full">
                          <LiveDonationBridge isDarkMode={isDarkMode} streamTitle="Live Shopping Streetwear & Drop FHT" />
                          <InStreamShoppingReels isDarkMode={isDarkMode} />
                          <ARVirtualFitting isDarkMode={isDarkMode} />

                          <div className="pt-6 border-t border-white/10 w-full">
                            <h3 className="text-sm font-black uppercase tracking-wider text-white mb-4">Hub Avancé & Social {dynamicPlatformName}</h3>
                            <AdvancedMarketHub isDarkMode={isDarkMode} />
                          </div>
                        </div>
                      ) : marketTab === 'donation' ? (
                        <DonationHub isDarkMode={isDarkMode} />
                      ) : (
                        <MarketReviewsHub isDarkMode={isDarkMode} />
                      )}
                    </div>
                  </>
                )}
              </div>
            ) : activeSection === 'foundation' ? (
              <div className="space-y-6 animate-fadeIn w-full p-6">
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setActiveSection('home')} 
                    className="text-xs px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer font-bold transition-all text-white flex items-center gap-1.5"
                  >
                    ← Retour au Hub
                  </button>
                  <button
                    onClick={() => handleSignOut()}
                    className="px-3.5 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 font-bold text-xs uppercase flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Déconnexion"
                  >
                    <LogOut size={14} /> Déconnexion
                  </button>
                </div>
                <FoundationHub isDarkMode={isDarkMode} />
              </div>
            ) : activeSection === 'portal' ? (
              <AdminPortal 
                isDarkMode={isDarkMode} 
                onSuccessLogin={() => {
                  setActiveSection('admin');
                  setAdminView('modules');
                }} 
              />
            ) : (
              /* INTEGRATION DU MAIN DASHBOARD HUB UNIFIÉ PLEIN ÉCRAN */
              <MainDashboardHub />
            )}
          </div>


        </>
      )}

    </main>
  );
}