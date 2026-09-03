'use client';
import MarketHub from '@/components/market/MarketHub';
import { useState, useEffect, useRef } from 'react';
import AdminSecurityGestureModal from '@/components/admin/AdminSecurityGestureModal';
import { Toaster, toast } from 'sonner';
import { Lock, X, ArrowRight, ArrowLeft, BarChart3, Package, RefreshCw, CreditCard, Settings, Moon, Sun, LogOut, Layers, Menu, Store, ShoppingBag, Video, Heart, ShieldCheck, Camera, ShieldAlert, Star, FileText } from 'lucide-react';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';
import ProfileHub from '@/components/ProfileHub';
import AdminPortal from '@/components/admin/AdminPortal';
import AdminHub from '@/components/admin/AdminHub';

import dynamic from 'next/dynamic';

const AdminLoadingSkeleton = () => (
  <div className="p-12 animate-pulse bg-white/5 rounded-3xl text-center flex flex-col items-center justify-center space-y-4 border border-white/10 backdrop-blur-md">
    <div className="w-12 h-12 rounded-full border-t-4 border-r-4 border-[#00E5FF] animate-spin"></div>
    <span className="text-[#00E5FF] font-mono text-sm tracking-widest">CHARGEMENT DU MODULE...</span>
  </div>
);

const VendorsManagement = dynamic(() => import('@/components/admin/VendorsManagement'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const AppUpdates = dynamic(() => import('@/components/admin/AppUpdates'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const SubscriptionsPayments = dynamic(() => import('@/components/admin/SubscriptionsPayments'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const SystemSettings = dynamic(() => import('@/components/admin/SystemSettings'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const SystemThemeManager = dynamic(() => import('@/components/admin/SystemThemeManager'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const VendorReviewsManager = dynamic(() => import('@/components/admin/VendorReviewsManager'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const OfficialStoreAdminManager = dynamic(() => import('@/components/admin/OfficialStoreAdminManager'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const FoundationAdminManager = dynamic(() => import('@/components/admin/FoundationAdminManager'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const CourierKycValidation = dynamic(() => import('@/components/admin/CourierKycValidation'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const AdminPromoManager = dynamic(() => import('@/components/market/promo/AdminPromoManager'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });

// Import de la Card Hub Vendeur (Portail Vendeur + Gestion de Boutique & Privilèges)
import HubVendeurCard from '@/components/HubVendeurCard';

// Imports pour enrichir le Market avec le Catalogue, Dashboard Pro, Fil Multimédia, Panier, Avis, Vue Boutique et Recherche Intelligente
import MarketCatalog from '@/components/market/official/MarketCatalog';
import VendorDashboard from '@/components/market/pro/VendorDashboard';
import MultimediaFeed from '@/components/market/media/MultimediaFeed';
import ShareSmartCartModal from '@/components/market/shared/ShareSmartCartModal';
import MarketReviewsHub from '@/components/market/MarketReviewsHub';
import StoreFrontView from '@/components/market/StoreFrontView';
import SmartSearchMarketBar from '@/components/market/SmartSearchMarketBar';

// Import du Hub Avancé & Social
import AdvancedMarketHub from '@/components/AdvancedMarketHub';

// Import du Hub de la Fondation HT (Heaven Terrence Foundation)
import FoundationHub from '@/components/foundation/FoundationHub';

// Import du Hub de la Passerelle Don / Market
import DonationHub from '@/components/market/donation/DonationHub';

// NOUVEAUX MODULES NOVAKORAX
import LiveDonationBridge from '@/components/market/media/LiveDonationBridge';
import KoraxScoreCard from '@/components/korax/KoraxScoreCard';
import InStreamShoppingReels from '@/components/market/media/InStreamShoppingReels';
import ARVirtualFitting from '@/components/market/media/ARVirtualFitting';

const GlobalAdminReport = dynamic(() => import('@/components/admin/GlobalAdminReport'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });
const AIMediaModerator = dynamic(() => import('@/components/admin/AIMediaModerator'), { ssr: false, loading: () => <AdminLoadingSkeleton /> });

// Import du Dashboard Unifié par Rôle
import MainDashboardHub from '@/components/MainDashboardHub';

// Import du Context Global des Paramètres
import { useGlobalSettings } from '@/components/profile/settings/GlobalAppSettingsContext';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';
import { 
  GlassAdminVendorIcon, 
  GlassAdminDeliveryIcon, 
  GlassAdminReleaseIcon, 
  GlassAdminEventIcon, 
  GlassAdminFlagsIcon, 
  GlassAdminFinancesIcon, 
  GlassAdminAiIcon, 
  GlassAdminIncidentsIcon 
} from '@/components/admin/icons/AdminGlassmorphicIcons';

export default function HomePage() {
  const { handleSignOut } = useAuthSignOut();
  const globalSettings = useGlobalSettings() as any;
  const isDarkMode = globalSettings?.isDarkMode ?? true;
  const toggleTheme = globalSettings?.toggleDarkMode ?? (() => {});
  const accentColorHex = globalSettings?.accentColor ?? '#00E5FF';

  const [activeSection, setActiveSection] = useState<'home' | 'profile' | 'admin' | 'portal' | 'market' | 'foundation' | 'vendor'>('home');
  const [clickCountAvatar, setClickCountAvatar] = useState<number>(0);
  const [isGestureModalOpen, setIsGestureModalOpen] = useState<boolean>(false);
  const lastClickTimeAvatarRef = useRef<number>(0);

  const handleAvatarClick = () => {
    const now = Date.now();
    const timeDiff = now - lastClickTimeAvatarRef.current;
    lastClickTimeAvatarRef.current = now;

    if (timeDiff < 600) {
      const nextCount = clickCountAvatar + 1;
      setClickCountAvatar(nextCount);
      if (nextCount === 3) {
        setIsGestureModalOpen(true);
        toast.info("🔐 Geste détecté ! Double authentification requise.");
        setClickCountAvatar(0);
      }
    } else {
      setClickCountAvatar(1);
    }
  };
  
  const [adminView, setAdminView] = useState<'dashboard' | 'modules'>('dashboard');
  
  type AdminTab = 
    | 'stats' 
    | 'vendors' 
    | 'kyc'
    | 'promos' 
    | 'moderation' 
    | 'reviews' 
    | 'official_store' 
    | 'foundation_admin' 
    | 'updates' 
    | 'subscriptions' 
    | 'settings'
    | 'delivery'
    | 'ai_master';

  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('stats');
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [clickCount, setClickCount] = useState<number>(0);

  const handleAdminTitleClick = () => {
    setClickCount((prev) => {
      const next = prev + 1;
      if (next === 3) {
        setShowPasswordModal(true);
        toast.info("🔑 Combinaison secrète détectée ! Saisie du mot de passe requise...");
        return 0;
      }
      return next;
    });
  };

  useEffect(() => {
    if (clickCount > 0) {
      const timer = setTimeout(() => setClickCount(0), 600); // 600ms pour réaliser le triple clic
      return () => clearTimeout(timer);
    }
  }, [clickCount]);

  const [marketTab, setMarketTab] = useState<'official' | 'pro' | 'media' | 'donation' | 'reviews'>('official');
  const [selectedStore, setSelectedStore] = useState<{ name: string; isOfficial: boolean } | null>(null);
  const [isSmartCartOpen, setIsSmartCartOpen] = useState<boolean>(false);

  const [dynamicPlatformName, setDynamicPlatformName] = useState<string>('NOVAKORAX');
  const [isAppInMaintenance, setIsAppInMaintenance] = useState<boolean>(false);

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
    if (adminPassword === 'novakorax2026') {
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
    if (section === 'profile') toast.info("Ouverture du Profil utilisateur...");
    if (section === 'vendor') toast.info("Ouverture de la Gestion de Boutique & Hub Vendeur...");
    if (section === 'portal') toast.info("Chargement du Portail d'Administration Sécurisé...");
    if (section === 'market') toast.info("Chargement du Market NOVAKORAX...");
    if (section === 'foundation') toast.info("Accès à la Fondation HT...");
  };

  const adminMenuItems = [
    { id: 'stats', label: 'Rapport Global & Stats', icon: BarChart3 },
    { id: 'vendors', label: 'Gestion des Vendeurs', icon: Package },
    { id: 'kyc', label: 'Validation KYC Livrateurs', icon: FileText },
    { id: 'promos', label: 'Gestion des Campagnes & Promos', icon: Layers },
    { id: 'moderation', label: 'Modération IA Médias', icon: ShieldCheck },
    { id: 'reviews', label: 'Notes & Avis Clients', icon: Star },
    { id: 'official_store', label: 'Boutique Officielle Admin', icon: Store },
    { id: 'foundation_admin', label: 'Panel Fondation FHT', icon: Heart },
    { id: 'updates', label: "Mises à jour de l'app", icon: RefreshCw },
    { id: 'subscriptions', label: 'Souscriptions & Paiements', icon: CreditCard },
    { id: 'settings', label: 'Paramètres Système & Thème', icon: Settings },
  ];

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
    <main className={`relative min-h-screen flex flex-col items-center justify-between overflow-hidden px-4 py-8 transition-colors duration-700 ${
      isDarkMode ? 'bg-[#0A1F44] text-[#F3F4F6]' : 'bg-[#F8FAFC] text-[#1E293B]'
    }`}>
      
      <ShareSmartCartModal 
        isOpen={isSmartCartOpen} 
        onClose={() => setIsSmartCartOpen(false)} 
        isDarkMode={isDarkMode} 
      />

      {activeSection === 'admin' ? (
        <div className={`fixed inset-0 z-50 flex flex-col md:flex-row ${isDarkMode ? 'bg-[#0A1F44] text-white' : 'bg-[#F8FAFC] text-slate-900'}`}>
          
          <div className={`md:hidden flex items-center justify-between p-4 border-b ${
            isDarkMode ? 'bg-[#071630] border-white/10' : 'bg-white border-slate-200'
          }`}>
            <div>
              <h1 className="text-lg font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-[#0A1F44]">
                {dynamicPlatformName}
              </h1>
              <p className="text-[9px] uppercase tracking-[0.2em] text-slate-400">
                ADMIN CONTROL CENTER
              </p>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              style={{ borderColor: accentColorHex }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2 cursor-pointer"
            >
              <Menu size={18} />
              <span>{isMobileMenuOpen ? 'Fermer le Menu' : 'Menu & Modules'}</span>
            </button>
          </div>

          <aside className={`select-none transition-all duration-300 custom-scrollbar ${
            isDarkMode ? 'bg-[#071630]/95 border-white/10 text-white' : 'bg-white/95 border-slate-200 text-slate-900'
          } ${
            isMobileMenuOpen 
              ? 'fixed inset-x-0 top-[64px] bottom-0 z-40 p-5 overflow-y-auto block backdrop-blur-2xl border-b shadow-2xl' 
              : 'hidden md:flex md:w-72 md:border-r md:flex-col md:justify-between md:p-5 md:overflow-y-auto md:max-h-screen md:sticky md:top-0'
          }`}>
            
            <div className="space-y-5">
              {/* En-tête de la barre latérale Admin */}
              <div className="hidden md:flex items-center gap-3 border-b border-white/10 pb-4">
                <div 
                  onClick={handleAvatarClick}
                  className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#00E5FF] via-purple-600 to-[#FF7A00] p-0.5 shadow-[0_0_15px_rgba(0,229,255,0.3)] cursor-pointer transition-transform transform hover:scale-105 active:scale-95 shrink-0"
                  title="Avatar Administrateur (Triple-clic de sécurité)"
                >
                  <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center font-black text-xs text-[#00E5FF]">
                    ADMIN
                  </div>
                </div>
                <div>
                  <h1 className="text-sm font-black tracking-wider text-white flex items-center gap-1">
                    <span>{dynamicPlatformName}</span>
                  </h1>
                  <p className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#00E5FF]">
                    SUPER ADMIN • MASTER HUB
                  </p>
                </div>
              </div>

              {/* Bouton d'accès rapide au Dashboard ou aux 9 Modules */}
              <button
                onClick={() => {
                  setAdminView(adminView === 'dashboard' ? 'modules' : 'dashboard');
                  setIsMobileMenuOpen(false);
                  toast.info(adminView === 'dashboard' ? "Ouverture des 9 modules avancés..." : "Retour au tableau de bord principal...");
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF]/20 via-[#FF7A00]/20 to-purple-600/20 border border-[#00E5FF]/40 text-xs font-black uppercase tracking-wider text-[#00E5FF] hover:bg-[#00E5FF]/30 transition-all cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.25)]"
              >
                <Layers size={16} />
                <span>{adminView === 'dashboard' ? 'Voir les 9 Modules' : 'Tableau de Bord Principal'}</span>
              </button>

              {/* Navigation de la barre latérale avec Icônes 3D Glassmorphic et Défilement Débloqué */}
              <nav className="space-y-2 pt-1 max-h-[calc(100vh-230px)] overflow-y-auto pr-1 custom-scrollbar">
                {adminMenuItems.map((item) => {
                  const FallbackIcon = item.icon;
                  const isActive = adminView === 'dashboard' && activeAdminTab === item.id;
                  
                  // Attribution dynamique des icônes 3D Glassmorphic
                  let render3DIcon = <FallbackIcon size={18} />;
                  if (item.id === 'stats') render3DIcon = <GlassAdminDeliveryIcon size={22} />;
                  if (item.id === 'vendors') render3DIcon = <GlassAdminVendorIcon size={22} />;
                  if (item.id === 'kyc') render3DIcon = <GlassAdminIncidentsIcon size={22} />;
                  if (item.id === 'promos') render3DIcon = <GlassAdminEventIcon size={22} />;
                  if (item.id === 'moderation') render3DIcon = <GlassAdminAiIcon size={22} />;
                  if (item.id === 'reviews') render3DIcon = <GlassAdminEventIcon size={22} />;
                  if (item.id === 'official_store') render3DIcon = <GlassAdminVendorIcon size={22} />;
                  if (item.id === 'foundation_admin') render3DIcon = <GlassAdminFinancesIcon size={22} />;
                  if (item.id === 'updates') render3DIcon = <GlassAdminReleaseIcon size={22} />;
                  if (item.id === 'subscriptions') render3DIcon = <GlassAdminFinancesIcon size={22} />;
                  if (item.id === 'settings') render3DIcon = <GlassAdminFlagsIcon size={22} />;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setAdminView('dashboard');
                        setActiveAdminTab(item.id as any);
                        setIsMobileMenuOpen(false);
                        toast.info(`Navigation vers : ${item.label}`);
                      }}
                      style={isActive ? { backgroundColor: `${accentColorHex}25`, borderColor: accentColorHex, color: '#00E5FF', boxShadow: `0 0 15px ${accentColorHex}40` } : {}}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-300 cursor-pointer border ${
                        isActive
                          ? 'border-[var(--accent-primary)] bg-[#00E5FF]/10 text-[#00E5FF] shadow-lg font-black'
                          : isDarkMode 
                            ? 'border-white/5 bg-black/20 text-slate-300 hover:bg-white/10 hover:border-white/20 hover:text-white' 
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                      }`}
                    >
                      <div className="shrink-0 p-1 rounded-xl bg-black/20 border border-white/10">
                        {render3DIcon}
                      </div>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Thème & Déconnexion */}
            <div className="space-y-3 pt-4 border-t border-white/10 mt-4">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Thème</span>
                <button
                  onClick={toggleTheme}
                  className={`p-2 rounded-full border transition-all cursor-pointer ${
                    isDarkMode ? 'border-white/10 bg-black/40 text-[#00E5FF]' : 'border-slate-200 bg-slate-100 text-[#FF7A00]'
                  }`}
                >
                  {isDarkMode ? <Moon size={16} /> : <Sun size={16} />}
                </button>
              </div>

              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-all cursor-pointer"
              >
                <LogOut size={16} />
                <span>Déconnexion</span>
              </button>
            </div>
          </aside>

          <main className="flex-1 p-4 md:p-8 overflow-y-auto min-h-screen pb-32">
            <ComponentErrorBoundary fallbackTitle="Panneau d'administration sous-jacent isolé" fallbackMessage="Une exception locale a été capturée. Cliquez sur Réinitialiser pour recharger ce composant sans impacter l'application.">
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
                  {activeAdminTab === 'kyc' && <CourierKycValidation isDarkMode={isDarkMode} />}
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
            </ComponentErrorBoundary>
          </main>

        </div>
      ) : (
        <>
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-40 blur-3xl">
            <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-to-tr from-[#0A1F44] via-[#FF7A00] to-[#00E5FF] animate-pulse duration-1000 transform rotate-12 scale-125 opacity-60" />
            <div className="absolute top-1/4 -right-1/4 w-[150%] h-[150%] bg-gradient-to-bl from-[#FF7A00] to-[#0A1F44] animate-ping duration-1000 opacity-30" />
          </div>

          <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />

          <div className="relative z-10 text-center space-y-2 mt-4 mb-8">
            <h1 
              onClick={handleAdminTitleClick}
              style={{ color: accentColorHex }}
              className="text-5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-[#0A1F44] animate-pulse cursor-pointer select-none"
              title="Cliquez trois fois ici pour l'accès admin rapide"
            >
              {dynamicPlatformName}
            </h1>
            <p className={`text-xs uppercase tracking-[0.3em] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Hub Central & Portail Universel
            </p>
          </div>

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

          <div className="relative z-10 w-full max-w-5xl my-auto px-4 flex flex-col justify-center space-y-6">
            {activeSection === 'profile' ? (
              <ProfileHub isDarkMode={isDarkMode} onBack={() => setActiveSection('home')} />
            ) : activeSection === 'vendor' ? (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button onClick={() => setActiveSection('home')} className="text-xs px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer font-bold transition-all text-white">← Retour au Hub</button>
                </div>
                <HubVendeurCard isDarkMode={isDarkMode} />
              </div>
            ) : activeSection === 'market' ? (
              <div className="space-y-6 animate-fadeIn w-full max-w-5xl mx-auto py-6">
                
                <header className="mb-6 border-b border-[#00E5FF]/30 pb-6 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => { setActiveSection('home'); setSelectedStore(null); }}
                      className="group flex items-center justify-center w-10 h-10 rounded-full border border-[#00E5FF]/30 text-[#00E5FF] hover:border-[#00E5FF] hover:bg-[#00E5FF]/10 transition-all duration-300 hover:scale-110 cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.2)]"
                      title="Retour au Hub"
                    >
                      <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
                    </button>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">Espace Market {dynamicPlatformName}</h2>
                      <p className="text-[11px] text-slate-400">Recherche intelligente, Catalogue officiel, Pro & Fil Social</p>
                    </div>
                  </div>

                  <button 
                    onClick={() => setIsSmartCartOpen(true)}
                    style={{ backgroundColor: accentColorHex }}
                    className="text-xs px-4 py-2.5 rounded-xl text-slate-950 font-black cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5"
                  >
                    <ShoppingBag size={14} /> Panier
                  </button>
                </header>

                <SmartSearchMarketBar 
                  isDarkMode={isDarkMode} 
                  onSelectStore={(name, isOfficial) => setSelectedStore({ name, isOfficial })} 
                />

                {selectedStore ? (
                  <StoreFrontView 
                    isDarkMode={isDarkMode} 
                    storeName={selectedStore.name} 
                    isOfficial={selectedStore.isOfficial} 
                    onBack={() => setSelectedStore(null)} 
                  />
                ) : (
                  <>
                    <div className="flex flex-wrap p-1 rounded-2xl bg-black/30 border border-white/10 max-w-4xl mx-auto">
                      <button
                        onClick={() => { setMarketTab('official'); toast.info("Affichage : Market Officiel"); }}
                        style={marketTab === 'official' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'official' ? 'shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <ShoppingBag size={14} /> Officiel
                      </button>
                      <button
                        onClick={() => { setMarketTab('pro'); toast.info("Affichage : Market Pro Vendeurs"); }}
                        style={marketTab === 'pro' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'pro' ? 'shadow-[0_0_15px_rgba(255,122,0,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Store size={14} /> Pro
                      </button>
                      <button
                        onClick={() => { setMarketTab('media'); toast.info("Affichage : Fil Multimédia & Reels Live"); }}
                        style={marketTab === 'media' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'media' ? 'shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Video size={14} /> Fil Social
                      </button>
                      <button
                        onClick={() => { setMarketTab('donation'); toast.info("Affichage : Passerelle Solidaire Panier ⇄ Fondation"); }}
                        style={marketTab === 'donation' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'donation' ? 'shadow-[0_0_15px_rgba(255,122,0,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Heart size={14} className="fill-current" /> Dons IA
                      </button>
                      <button
                        onClick={() => { setMarketTab('reviews'); toast.info("Affichage : Espace Notes & Avis Market"); }}
                        style={marketTab === 'reviews' ? { backgroundColor: accentColorHex, color: '#0A1F44' } : {}}
                        className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          marketTab === 'reviews' ? 'shadow-[0_0_15px_rgba(255,191,0,0.4)]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Star size={14} className="fill-current" /> Avis
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-bold uppercase text-[#00E5FF]">Raccourci Boutiques Partenaires</h4>
                        <p className="text-[11px] text-slate-300">Cliquez sur une boutique pour afficher son catalogue complet et ses suggestions IA :</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button 
                          onClick={() => { setSelectedStore({ name: `${dynamicPlatformName} Official Flagship`, isOfficial: true }); toast.info("Ouverture Boutique Officielle"); }}
                          className="px-3.5 py-2 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-bold uppercase cursor-pointer hover:bg-[#00E5FF]/30"
                        >
                          👑 {dynamicPlatformName} Official
                        </button>
                        <button 
                          onClick={() => { setSelectedStore({ name: "Pro Store : CyberStreet Wear", isOfficial: false }); toast.info("Ouverture Boutique Pro"); }}
                          className="px-3.5 py-2 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/40 text-[#FF7A00] text-xs font-bold uppercase cursor-pointer hover:bg-[#FF7A00]/30"
                        >
                          🏪 CyberStreet Wear (Pro)
                        </button>
                      </div>
                    </div>

                    <div className="pt-4">
                      {marketTab === 'official' ? (
                        <MarketCatalog isDarkMode={isDarkMode} />
                      ) : marketTab === 'pro' ? (
                        <VendorDashboard isDarkMode={isDarkMode} />
                      ) : marketTab === 'media' ? (
                        <div className="space-y-8">
                          <LiveDonationBridge isDarkMode={isDarkMode} streamTitle="Live Shopping Streetwear & Drop FHT" />
                          <InStreamShoppingReels isDarkMode={isDarkMode} />
                          <ARVirtualFitting isDarkMode={isDarkMode} />

                          <div className="pt-6 border-t border-white/10">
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
              <div className="space-y-6 animate-fadeIn w-full max-w-5xl mx-auto py-6">
                <div className="flex justify-end">
                  <button 
                    onClick={() => setActiveSection('home')} 
                    className="text-xs px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer font-bold transition-all text-white flex items-center gap-1.5"
                  >
                    ← Retour au Hub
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
              /* INTEGRATION DU MAIN DASHBOARD HUB UNIFIÉ PAR RÔLE */
              <MainDashboardHub />
            )}
          </div>

          <footer className="relative z-10 text-center py-6 mt-8">
            <p className={`text-[10px] uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              {dynamicPlatformName} Ecosystem • Tous droits réservés
            </p>
          </footer>
        </>
      )}

      {/* Modale de changement de mot de passe admin par triple-clic */}
      <AdminSecurityGestureModal 
        isOpen={isGestureModalOpen} 
        onClose={() => setIsGestureModalOpen(false)} 
        isDarkMode={isDarkMode} 
      />

    </main>
  );
}