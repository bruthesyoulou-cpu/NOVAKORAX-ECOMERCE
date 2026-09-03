'use client';
/**
 * 🔒 CLAUSE DE VERROUILLAGE STRICT DU DESIGN SYSTEM HAUT STANDING - NOVAKORAX
 * DIRECTIVE : INTERDICTION FORMELLE DE MODIFIER OU RÉGRESSER LA DISPOSITION PLEINE LARGEUR,
 * LA HIÉRARCHIE DES COMPOSANTS OU LES BORDURES GLASSMORPHISM SANS L'AUTORISATION EXPLICITE DU PROPRIÉTAIRE.
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Store, ShoppingBag, LogOut, Sun, Moon, ArrowRight, Package, Sparkles, Navigation, Heart, Video, Star, Compass, Menu, X, ShieldCheck, Lock, KeyRound, Volume2, VolumeX, Vibrate } from 'lucide-react';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';
import { loadDevicePreferences, saveDevicePreferences } from '@/lib/hardware/devicePreferences';
import { playSystemTone, triggerHaptic } from '@/lib/hardware/deviceBridge';

// Imports des modules de l'écosystème
import DeliveryAppHub from '@/components/delivery/DeliveryAppHub';
import MarketCatalog from '@/components/market/official/MarketCatalog';
import VendorDashboard from '@/components/market/pro/VendorDashboard';
import MultimediaFeed from '@/components/market/media/MultimediaFeed';
import FoundationHub from '@/components/foundation/FoundationHub';
import MarketReviewsHub from '@/components/market/MarketReviewsHub';
import ProfileHub from '@/components/ProfileHub';
import HubVendeurCard from '@/components/HubVendeurCard';
import KoraxScoreCard from '@/components/korax/KoraxScoreCard';
import AdvancedMarketHub from '@/components/AdvancedMarketHub';
import { GlassProfileIcon, GlassMarketIcon, GlassBoutiqueIcon, GlassFondationIcon } from '@/components/ui/icons/GlassmorphicIcons';
import ContextualHelpDrawer from '@/components/common/ContextualHelpDrawer';
import TermsAndConductModal from '@/components/legal/TermsAndConductModal';
import ComprehensiveInlineGuideSection from '@/components/help/ComprehensiveInlineGuideSection';
import SentinelErrorBoundary from '@/components/common/SentinelErrorBoundary';
import WorkspaceSwitcherCards from '@/components/navigation/WorkspaceSwitcherCards';
import { useTranslation, useGlobalApp } from '@/providers/GlobalAppProvider';

export default function MainDashboardHub() {
  const router = useRouter();
  const { handleSignOut } = useAuthSignOut();
  const { theme, toggleTheme } = useGlobalApp();
  const isDarkMode = theme === 'dark';
  const [isTermsOpen, setIsTermsOpen] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<'client' | 'vendeur' | 'livreur' | 'home'>('home');
  const [userEmail, setUserEmail] = useState('');
  const [animatingIcon, setAnimatingIcon] = useState<string | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const { t } = useTranslation();

  // Sous-onglets actifs pour l'espace client
  const [activeClientTab, setActiveClientTab] = useState<'market' | 'social' | 'foundation' | 'reviews'>('market');
  
  // Navigation spécifique pour la vue Hub Central
  const [homeSubSection, setHomeSubSection] = useState<'hub' | 'profile' | 'vendor' | 'market' | 'foundation'>('hub');

  // --- ÉTATS & REFS POUR LA SÉCURITÉ ADMIN (TRIPLE CLIC & CODES SECRETS) ---
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>('');
  const clickCountRef = React.useRef(0);
  const clickTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleTripleClickAdmin = () => {
    clickCountRef.current += 1;

    // Sur la page d'accueil client (Étape 1), le triple-clic redirige vers le Portail Pré-Admin (Étape 2)
    if (clickCountRef.current >= 3) {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickCountRef.current = 0;
      toast.info("🔑 Triple-clic détecté ! Redirection vers le Portail Pré-Admin...");
      router.push('/admin');
      return;
    }

    // Sur le Portail Pré-Admin (Étape 2), le double-clic ouvre le Sas de Sécurité (Étape 3)
    if (clickCountRef.current === 2 && (isPreAdminPage || typeof window !== 'undefined' && window.location.pathname.includes('/admin'))) {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickCountRef.current = 0;
      setShowAdminModal(true);
      toast.info("🔐 Double-clic Pré-Admin détecté ! Ouverture du Sas de Sécurité Admin...");
      return;
    }

    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 500);
  };

  const handleLogoClick = handleTripleClickAdmin;

  const handleAdminAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPass = adminPasswordInput.trim();
    if (cleanPass === 'novakorax_secure_admin_2026' || cleanPass === 'novakorax2026') {
      localStorage.setItem('novakorax_admin_unlocked', 'true');
      toast.success("🔐 Accès Admin autorisé avec succès ! Déverrouillage de l'Admin Control Center...");
      setShowAdminModal(false);
      setAdminPasswordInput('');
      router.push('/admin/super-hub/ai-master');
    } else {
      toast.error("❌ Mot de passe administrateur incorrect.");
    }
  };

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);

  useEffect(() => {
    // Initialisation des préférences matérielles natives
    const prefs = loadDevicePreferences();
    setSoundEnabled(prefs.audioSoundEnabled);
    setHapticsEnabled(prefs.hapticVibrationEnabled);
    
    // We synchronize the global theme if device prefs differ initially
    if (prefs.systemTheme && prefs.systemTheme !== theme) {
      // It's handled by GlobalAppProvider, so we don't strictly need to set it here
      // to avoid double triggers, but we respect the global theme now.
    }

    let session = localStorage.getItem('novakorax_user_session');
    if (!session && typeof window !== 'undefined') {
      const defaultSession = { email: 'client@novakorax.com', name: 'Acheteur Novakorax', role: 'client' };
      localStorage.setItem('novakorax_user_session', JSON.stringify(defaultSession));
      session = JSON.stringify(defaultSession);
    }

    if (session) {
      try {
        const parsed = JSON.parse(session);
        setUserEmail(parsed.email || 'client@novakorax.com');
      } catch (e) {
        console.error("Erreur de session", e);
      }
    }
  }, [theme]); // add theme to dependencies so it's fresh

  const handleToggleTheme = () => {
    toggleTheme();
    triggerHaptic('light');
    if (soundEnabled) playSystemTone('haptic_click', 0.2);
  };

  const handleToggleSound = () => {
    const nextSound = !soundEnabled;
    setSoundEnabled(nextSound);
    if (nextSound) playSystemTone('haptic_click', 0.2);
    saveDevicePreferences({
      ...loadDevicePreferences(),
      audioSoundEnabled: nextSound,
    });
    toast.info(nextSound ? "🔊 Sons d'interface activés" : "🔇 Sons désactivés");
  };

  const handleToggleHaptics = () => {
    const nextHaptics = !hapticsEnabled;
    setHapticsEnabled(nextHaptics);
    if (nextHaptics) triggerHaptic('success');
    if (soundEnabled) playSystemTone('haptic_click', 0.2);
    saveDevicePreferences({
      ...loadDevicePreferences(),
      hapticVibrationEnabled: nextHaptics,
    });
    toast.info(nextHaptics ? "📳 Vibrations haptiques activées" : "📴 Vibrations désactivées");
  };

  const [isPreAdminPage, setIsPreAdminPage] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsPreAdminPage(window.location.pathname.includes('/admin'));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('novakorax_admin_unlocked');
    toast.info("🚪 Déconnexion effectuée : Redirection vers la page d'accueil (Unir Vendre Partager).");
    handleSignOut();
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  const handleRoleChange = (role: 'client' | 'vendeur' | 'livreur' | 'home') => {
    if (hapticsEnabled) triggerHaptic('light');
    if (soundEnabled) playSystemTone('haptic_click', 0.2);
    setAnimatingIcon(role);
    setUserRole(role);
    setHomeSubSection('hub');
    setIsMobileNavOpen(false);
    setTimeout(() => setAnimatingIcon(null), 800);
  };

  return (
    <div className={`min-w-0 w-full max-w-full min-h-screen transition-all duration-700 flex flex-col overflow-x-hidden ${isDarkMode ? 'bg-[#090D16] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'}`}>

      {/* BANNIÈRE SPÉCIFIQUE PORTAIL PRÉ-ADMIN (IMAGE 1 : /admin) */}
      {isPreAdminPage && (
        <div className="w-full py-6 px-4 text-center bg-gradient-to-b from-[#FF7A00]/15 via-purple-950/20 to-transparent border-b border-white/10 space-y-3 animate-fadeIn">
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.25em] text-[#FF7A00] drop-shadow-[0_0_20px_rgba(255,122,0,0.4)]">
            NOVAKORAX
          </h1>
          <p className="text-xs sm:text-sm font-mono tracking-[0.3em] text-slate-300 uppercase font-bold">
            HUB CENTRAL & PORTAIL UNIVERSEL
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/40 text-[#00E5FF] text-[11px] font-mono font-bold shadow-[0_0_15px_rgba(0,229,255,0.2)]">
              <Lock size={12} className="animate-pulse" />
              <span>🔐 Portail Pré-Admin Novakorax — Vous êtes à proximité du Panel Admin (Double-cliquez sur le logo ou entrez le mot de passe secret).</span>
            </div>

            {/* Bouton Portail Admin Sécurisé (Image 2) */}
            <button
              onClick={() => {
                setShowAdminModal(true);
                toast.info("🔐 Ouverture du Sas de Sécurité Admin...");
              }}
              className="px-5 py-2 rounded-2xl bg-gradient-to-r from-[#FF7A00] to-orange-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
            >
              <KeyRound size={15} /> Portail Admin Sécurisé
            </button>
          </div>
        </div>
      )}

      {/* Barre de navigation supérieure en Plein Écran absolu */}
      <header className={`sticky top-0 z-50 flex items-center justify-between px-4 sm:px-6 lg:px-10 py-3 border-b backdrop-blur-2xl w-full transition-colors ${
        isDarkMode ? 'bg-[#090D16]/95 border-white/10' : 'bg-white/95 border-slate-200 shadow-sm'
      }`}>
        <div 
          onClick={handleLogoClick} 
          className="flex items-center gap-2.5 cursor-pointer select-none group"
          title="Double-cliquez pour l'Accès Secret Admin"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center shadow-[0_0_15px_rgba(0,229,255,0.4)] flex-shrink-0 group-hover:scale-105 transition-transform">
            <Sparkles size={18} className="text-slate-950 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-[#0A1F44]">
              NOVAKORAX
            </h1>
            <p className="text-[9px] font-mono text-slate-400">Unir Vendre Partager.</p>
          </div>
        </div>

        {/* Contrôles Matériels Rapides (Son, Haptique, Thème, Déconnexion) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={handleToggleSound}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              soundEnabled 
                ? (isDarkMode ? 'border-white/10 bg-white/5 text-[#00E5FF] hover:bg-white/10' : 'border-slate-200 bg-white text-[#00E5FF] shadow-sm')
                : (isDarkMode ? 'border-white/5 bg-transparent text-slate-600' : 'border-slate-200 bg-slate-100 text-slate-400')
            }`}
            title={soundEnabled ? "Couper les sons d'interface" : "Activer les sons d'interface"}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            onClick={handleToggleHaptics}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              hapticsEnabled 
                ? (isDarkMode ? 'border-white/10 bg-white/5 text-[#FF7A00] hover:bg-white/10' : 'border-slate-200 bg-white text-[#FF7A00] shadow-sm')
                : (isDarkMode ? 'border-white/5 bg-transparent text-slate-600' : 'border-slate-200 bg-slate-100 text-slate-400')
            }`}
            title={hapticsEnabled ? "Désactiver les vibrations haptiques" : "Activer les vibrations haptiques"}
          >
            <Vibrate size={16} />
          </button>

          <button
            onClick={handleToggleTheme}
            className={`p-2 sm:p-2.5 rounded-xl border transition-all cursor-pointer ${
              isDarkMode ? 'border-white/10 bg-white/5 text-[#00E5FF] hover:bg-white/10' : 'border-slate-200 bg-white text-[#FF7A00] shadow-sm'
            }`}
            title="Basculer le thème (Mode Sombre / Clair)"
          >
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-all cursor-pointer"
            title="Déconnexion"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </header>

      {/* Corps principal Haut Standing Pleine Largeur Réactive (Web & Mobile) */}
      <main className="flex-1 w-full px-3 sm:px-6 md:px-10 lg:px-14 xl:px-20 py-4 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Sélecteur d'espace de travail — 3D Glassmorphism & Adaptatif Mobile / Desktop */}
        <WorkspaceSwitcherCards
          userRole={userRole}
          onRoleChange={handleRoleChange}
          isDarkMode={isDarkMode}
          onTripleClickAdmin={handleTripleClickAdmin}
        />

        {/* CONTENU ACTIF PLEIN ÉCRAN LIBÉRÉ */}
        {userRole === 'home' && (
          <div className="w-full space-y-6 sm:space-y-8 animate-fadeIn">
            {homeSubSection === 'hub' ? (
              <div className="space-y-6 sm:space-y-8 w-full">
                <KoraxScoreCard isDarkMode={isDarkMode} />

                {/* 4 Grandes Cartes d'Accueil Déployées */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6 w-full">
                  <div 
                    onClick={() => setHomeSubSection('profile')}
                    className={`group relative p-5 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl backdrop-blur-2xl shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.015] ${
                      isDarkMode 
                        ? 'bg-gradient-to-b from-white/[0.07] via-white/[0.03] to-transparent border border-white/10 hover:border-[var(--accent-primary)] hover:shadow-[0_0_30px_var(--accent-glow)]' 
                        : 'bg-white border border-slate-200 shadow-md hover:shadow-xl hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <div className="flex items-center space-x-3.5 mb-3.5">
                      <GlassProfileIcon size={56} className="flex-shrink-0" />
                      <div>
                        <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-white">Profil</h3>
                        <p className={`text-[10px] sm:text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Sécurité & Paramètres</p>
                      </div>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      Gérez vos informations d'authentification multi-canal et préférences.
                    </p>
                  </div>

                  <div 
                    onClick={() => setHomeSubSection('vendor')}
                    className={`group relative p-5 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl backdrop-blur-2xl shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.015] ${
                      isDarkMode 
                        ? 'bg-gradient-to-b from-white/[0.07] via-white/[0.03] to-transparent border border-white/10 hover:border-[var(--accent-primary)] hover:shadow-[0_0_30px_var(--accent-glow)]' 
                        : 'bg-white border border-slate-200 shadow-md hover:shadow-xl hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <div className="flex items-center space-x-3.5 mb-3.5">
                      <GlassBoutiqueIcon size={56} className="flex-shrink-0" />
                      <div>
                        <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-white">Gestion Boutique</h3>
                        <p className={`text-[10px] sm:text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Hub Vendeur</p>
                      </div>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      Gérez vos catalogues, stocks et privilèges d'abonnement vendeur.
                    </p>
                  </div>

                  <div 
                    onClick={() => setHomeSubSection('market')}
                    className={`group relative p-5 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl backdrop-blur-2xl shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.015] ${
                      isDarkMode 
                        ? 'bg-gradient-to-b from-white/[0.07] via-white/[0.03] to-transparent border border-white/10 hover:border-[var(--accent-primary)] hover:shadow-[0_0_30px_var(--accent-glow)]' 
                        : 'bg-white border border-slate-200 shadow-md hover:shadow-xl hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <div className="flex items-center space-x-3.5 mb-3.5">
                      <GlassMarketIcon size={56} className="flex-shrink-0" />
                      <div>
                        <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-white">Espace Client</h3>
                        <p className={`text-[10px] sm:text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Market & Social</p>
                      </div>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      Explorez le Market Streetwear, la cabine d'essayage AR, et vos réseaux sociaux intégrés.
                    </p>
                  </div>

                  <div 
                    onClick={() => setHomeSubSection('foundation')}
                    className={`group relative p-5 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl backdrop-blur-2xl shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.015] ${
                      isDarkMode 
                        ? 'bg-gradient-to-b from-white/[0.07] via-white/[0.03] to-transparent border border-white/10 hover:border-[var(--accent-primary)] hover:shadow-[0_0_30px_var(--accent-glow)]' 
                        : 'bg-white border border-slate-200 shadow-md hover:shadow-xl hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <div className="flex items-center space-x-3.5 mb-3.5">
                      <GlassFondationIcon size={56} className="flex-shrink-0" />
                      <div>
                        <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-white">Fondation HT</h3>
                        <p className={`text-[10px] sm:text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Heaven Terrence</p>
                      </div>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      Participez aux campagnes humanitaires et actions solidaires.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 w-full">
                <div className="flex justify-start">
                  <button 
                    onClick={() => setHomeSubSection('hub')} 
                    className="text-xs px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer font-bold transition-all text-white flex items-center gap-1.5 shadow-md"
                  >
                    ← Retour au Hub Central
                  </button>
                </div>
                {homeSubSection === 'profile' && (
                  <SentinelErrorBoundary componentName="ProfileHub" fallbackTitle="Espace Profil & Vault NFC">
                    <ProfileHub isDarkMode={isDarkMode} onBack={() => setHomeSubSection('hub')} />
                  </SentinelErrorBoundary>
                )}
                {homeSubSection === 'vendor' && (
                  <SentinelErrorBoundary componentName="HubVendeurCard" fallbackTitle="Hub Vendeur Pro">
                    <HubVendeurCard isDarkMode={isDarkMode} />
                  </SentinelErrorBoundary>
                )}
                {homeSubSection === 'market' && (
                  <SentinelErrorBoundary componentName="MarketCatalog" fallbackTitle="Catalogue Novakorax">
                    <MarketCatalog isDarkMode={isDarkMode} />
                  </SentinelErrorBoundary>
                )}
                {homeSubSection === 'foundation' && (
                  <SentinelErrorBoundary componentName="FoundationHub" fallbackTitle="Fondation FHT">
                    <FoundationHub isDarkMode={isDarkMode} />
                  </SentinelErrorBoundary>
                )}
              </div>
            )}
          </div>
        )}

        {userRole === 'livreur' && (
          <div className="space-y-6 animate-fadeIn w-full">
            <SentinelErrorBoundary componentName="DeliveryAppHub" fallbackTitle="Espace Livreur Pro">
              <DeliveryAppHub isDarkMode={isDarkMode} />
            </SentinelErrorBoundary>
          </div>
        )}

        {userRole === 'vendeur' && (
          <div className="space-y-6 animate-fadeIn w-full">
            <SentinelErrorBoundary componentName="VendorDashboard" fallbackTitle="Espace Vendeur Pro">
              <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/[0.06] via-white/[0.03] to-transparent border border-white/10 hover:border-[#FF7A00]/30 backdrop-blur-2xl space-y-6 shadow-2xl w-full transition-all">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 sm:p-3.5 rounded-2xl bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30 shadow-sm">
                      <Store size={24} />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-black uppercase text-white">Tableau de Bord Vendeur</h2>
                      <p className="text-xs text-slate-400 font-mono">Boutique : {userEmail || 'vendeur_pro@novakorax.com'}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => toast.success("Ouverture de la gestion des stocks...")}
                    className="w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#FF7A00] to-amber-600 text-white font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:opacity-95 transition-all"
                  >
                    <Package size={16} /> Gérer mes articles <ArrowRight size={14} />
                  </button>
                </div>

                <VendorDashboard isDarkMode={isDarkMode} />
              </div>
            </SentinelErrorBoundary>
          </div>
        )}

        {userRole === 'client' && (
          <div className="space-y-6 animate-fadeIn w-full">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap p-1.5 rounded-2xl bg-black/40 border border-white/10 gap-1 w-full">
              <button
                onClick={() => { setActiveClientTab('market'); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
                  activeClientTab === 'market' 
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-[0_0_20px_var(--accent-glow)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <ShoppingBag size={14} /> Market
              </button>
              <button
                onClick={() => { setActiveClientTab('social'); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
                  activeClientTab === 'social' 
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-[0_0_20px_var(--accent-glow)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Video size={14} /> Social
              </button>
              <button
                onClick={() => { setActiveClientTab('foundation'); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
                  activeClientTab === 'foundation' 
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-[0_0_20px_var(--accent-glow)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Heart size={14} /> Fondation
              </button>
              <button
                onClick={() => { setActiveClientTab('reviews'); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
                  activeClientTab === 'reviews' 
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-[0_0_20px_var(--accent-glow)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Star size={14} /> Avis
              </button>
            </div>

            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/[0.06] via-white/[0.03] to-transparent border border-white/10 hover:border-[#00E5FF]/30 backdrop-blur-2xl space-y-6 shadow-2xl w-full transition-all">
              {activeClientTab === 'market' && (
                <SentinelErrorBoundary componentName="MarketCatalog" fallbackTitle="Catalogue Market">
                  <MarketCatalog isDarkMode={isDarkMode} />
                </SentinelErrorBoundary>
              )}
              {activeClientTab === 'social' && (
                <SentinelErrorBoundary componentName="MultimediaFeed" fallbackTitle="Fil Social & Hub Avancé">
                  <div className="space-y-8 w-full">
                    <MultimediaFeed isDarkMode={isDarkMode} />
                    <div className="pt-8 border-t border-white/10 w-full">
                      <h3 className="text-sm font-black uppercase tracking-wider text-white mb-4">Hub Avancé & Social</h3>
                      <AdvancedMarketHub isDarkMode={isDarkMode} />
                    </div>
                  </div>
                </SentinelErrorBoundary>
              )}
              {activeClientTab === 'foundation' && (
                <SentinelErrorBoundary componentName="FoundationHub" fallbackTitle="Fondation FHT">
                  <FoundationHub isDarkMode={isDarkMode} />
                </SentinelErrorBoundary>
              )}
              {activeClientTab === 'reviews' && (
                <SentinelErrorBoundary componentName="MarketReviewsHub" fallbackTitle="Avis Vérifiés">
                  <MarketReviewsHub isDarkMode={isDarkMode} />
                </SentinelErrorBoundary>
              )}
            </div>
          </div>
        )}

      </main>

      {/* --- SECTION DÉDIÉE DE DOCUMENTATION & GUIDES INTÉGRÉS DÉROULABLES --- */}
      <ComprehensiveInlineGuideSection 
        currentRole={userRole}
        isDarkMode={isDarkMode}
      />

      {/* Footer Haut Standing Pleine Largeur */}
      <footer className={`w-full py-6 px-4 sm:px-8 md:px-12 border-t mt-auto backdrop-blur-xl ${
        isDarkMode ? 'border-white/10 bg-black/50 text-slate-400' : 'border-slate-200 bg-white/90 text-slate-600 shadow-inner'
      }`}>
        <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          
          {/* Bloc Marque */}
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse" />
            <span className="font-black tracking-widest text-white uppercase text-xs">
              NOVAKORAX <span className="text-[#FF7A00]">ECOSYSTEM</span>
            </span>
            <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">• Unir Vendre Partager</span>
          </div>

          {/* Bloc Centre : Mode d'Emploi de l'Espace Actif */}
          <div className="flex items-center gap-2">
            <ContextualHelpDrawer
              spaceId={
                userRole === 'vendeur' ? 'vendor' :
                userRole === 'livreur' ? 'courier' :
                userRole === 'client' && activeClientTab === 'foundation' ? 'fht' :
                'market'
              }
              variant="footer_link"
              buttonLabel={`📖 Guide & Bonnes Pratiques (${userRole === 'home' ? 'Hub Central' : userRole === 'client' ? 'Acheteur' : userRole === 'vendeur' ? 'Vendeur' : 'Livreur'})`}
              onOpenTermsModal={() => setIsTermsOpen(true)}
            />
          </div>

          {/* Bloc Droite : Liens Légaux & Charte Tripartite */}
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <button
              onClick={() => setIsTermsOpen(true)}
              className="text-slate-400 hover:text-[#00E5FF] transition-colors cursor-pointer hover:underline"
            >
              Charte de Respect & Conduite
            </button>
            <span className="text-slate-600">•</span>
            <button
              onClick={() => setIsTermsOpen(true)}
              className="text-slate-400 hover:text-[#FF7A00] transition-colors cursor-pointer hover:underline"
            >
              CGU & Protection Séquestre
            </button>
          </div>

        </div>
      </footer>

      {/* --- MODALE DE SÉCURITÉ ADMIN (TRIPLE CLIC) --- */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-sm p-6 rounded-3xl bg-[#0A1F44] border border-cyan-500/50 shadow-[0_0_40px_rgba(0,229,255,0.3)] space-y-5 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <ShieldCheck size={18} />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wider">Sécurité Admin Requise</h4>
              </div>
              <button 
                onClick={() => { setShowAdminModal(false); setAdminPasswordInput(''); }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAdminAuthSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-300 font-mono">Mot de passe Administrateur :</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                  <input
                    type="password"
                    required
                    value={adminPasswordInput}
                    onChange={(e) => setAdminPasswordInput(e.target.value)}
                    placeholder="Entrez le mot de passe..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-cyan-500/40 text-xs text-white focus:outline-none focus:border-cyan-400"
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
              >
                Vérifier & Ouvrir le Panel
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modale CGU & Charte de Respect Tripartite */}
      <TermsAndConductModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialRole={userRole === 'vendeur' ? 'vendor' : userRole === 'livreur' ? 'courier' : 'customer'}
      />

    </div>
  );
}