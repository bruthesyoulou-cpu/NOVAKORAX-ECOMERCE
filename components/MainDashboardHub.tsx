'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Store, ShoppingBag, LogOut, Sun, Moon, ArrowRight, Package, Sparkles, Navigation, Heart, Video, Star, Compass, Menu, X, ShieldCheck, Lock } from 'lucide-react';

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

export default function MainDashboardHub() {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [userRole, setUserRole] = useState<'client' | 'vendeur' | 'livreur' | 'home'>('home');
  const [userEmail, setUserEmail] = useState('');
  const [animatingIcon, setAnimatingIcon] = useState<string | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  // Sous-onglets actifs pour l'espace client
  const [activeClientTab, setActiveClientTab] = useState<'market' | 'social' | 'foundation' | 'reviews'>('market');
  
  // Navigation spécifique pour la vue Hub Central
  const [homeSubSection, setHomeSubSection] = useState<'hub' | 'profile' | 'vendor' | 'market' | 'foundation'>('hub');

  // --- ÉTATS POUR LA SÉCURITÉ ADMIN (TRIPLE CLIC) ---
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>('');
  const [clickCount, setClickCount] = useState<number>(0);
  const SECURE_ADMIN_PASSWORD = 'novakorax_secure_admin_2026';

  const handleTripleClickAdmin = () => {
    setClickCount((prev) => {
      const newCount = prev + 1;
      if (newCount === 3) {
        setShowAdminModal(true);
        return 0;
      }
      setTimeout(() => setClickCount(0), 600);
      return newCount;
    });
  };

  const handleAdminAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasswordInput === SECURE_ADMIN_PASSWORD) {
      localStorage.setItem('novakorax_admin_unlocked', 'true');
      toast.success("🔐 Accès Admin autorisé avec succès !");
      setShowAdminModal(false);
      setAdminPasswordInput('');
      window.dispatchEvent(new CustomEvent('open_admin_panel'));
      router.push('/login'); // Ou redirection vers ton panel admin
    } else {
      toast.error("❌ Mot de passe administrateur incorrect.");
    }
  };

  useEffect(() => {
    const session = localStorage.getItem('novakorax_user_session');
    if (session) {
      try {
        const parsed = JSON.parse(session);
        setUserEmail(parsed.email || '');
        if (parsed.email?.includes('admin')) {
          router.push('/login');
        }
      } catch (e) {
        console.error("Erreur de session", e);
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('novakorax_user_session');
    toast.success("Déconnexion réussie.");
    router.push('/login');
  };

  const handleRoleChange = (role: 'client' | 'vendeur' | 'livreur' | 'home') => {
    setAnimatingIcon(role);
    setUserRole(role);
    setHomeSubSection('hub');
    setIsMobileNavOpen(false);
    toast.success(`Espace actif : ${role === 'home' ? 'Hub Central' : role === 'client' ? 'Client' : role === 'vendeur' ? 'Vendeur Pro' : 'Livreur Terrain'}`);
    setTimeout(() => setAnimatingIcon(null), 800);
  };

  return (
    <div className={`min-w-0 w-full max-w-full min-h-screen-dvh transition-all duration-700 flex flex-col overflow-x-hidden ${isDarkMode ? 'bg-[#030712] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'}`}>

      
      {/* Barre de navigation supérieure en Plein Écran absolu (Logo étoile cliquable en triple clic) */}
      <header className={`sticky top-0 z-50 flex items-center justify-between px-3 sm:px-6 lg:px-10 py-3.5 border-b backdrop-blur-2xl w-full transition-colors ${
        isDarkMode ? 'bg-[#030712]/95 border-white/10' : 'bg-white/95 border-slate-200 shadow-sm'
      }`}>
        <div 
          onClick={handleTripleClickAdmin} 
          className="flex items-center gap-2.5 cursor-pointer select-none group"
          title="Triple clic pour accès sécurisé Admin"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center shadow-[0_0_15px_rgba(0,229,255,0.4)] flex-shrink-0 group-hover:scale-105 transition-transform">
            <Sparkles size={16} className="text-slate-950 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <h1 className="text-xs sm:text-base font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-[#0A1F44] truncate">
              NOVAKORAX
            </h1>
            <p className="text-[8px] font-mono text-slate-400">Unir Vendre Partager.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
            className={`sm:hidden p-2 rounded-xl border transition-all cursor-pointer ${
              isDarkMode ? 'border-white/10 bg-white/5 text-[#00E5FF]' : 'border-slate-200 bg-white text-[#FF7A00]'
            }`}
            title="Menu"
          >
            {isMobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-2 sm:p-2.5 rounded-xl border transition-all cursor-pointer ${
              isDarkMode ? 'border-white/10 bg-white/5 text-[#00E5FF] hover:bg-white/10' : 'border-slate-200 bg-white text-[#FF7A00] shadow-sm'
            }`}
            title="Thème"
          >
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            onClick={handleLogout}
            className="p-2 sm:p-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
            title="Déconnexion"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Menu mobile déroulant plein écran */}
      {isMobileNavOpen && (
        <div className={`sm:hidden fixed inset-x-0 top-[61px] z-40 p-4 border-b backdrop-blur-3xl animate-fadeIn space-y-2 w-full shadow-2xl ${
          isDarkMode ? 'bg-[#030712]/98 border-white/10' : 'bg-white/98 border-slate-200'
        }`}>
          <p className="text-[10px] uppercase font-mono text-slate-400 px-1">Espaces de travail :</p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => handleRoleChange('home')} className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${userRole === 'home' ? 'bg-purple-500/20 border-purple-400 text-purple-300' : 'bg-white/5 border-white/10 text-slate-300'}`}>
              <Compass size={15} /> Hub Central
            </button>
            <button onClick={() => handleRoleChange('client')} className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${userRole === 'client' ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-white/5 border-white/10 text-slate-300'}`}>
              <ShoppingBag size={15} /> Client
            </button>
            <button onClick={() => handleRoleChange('vendeur')} className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${userRole === 'vendeur' ? 'bg-orange-500/20 border-orange-400 text-orange-300' : 'bg-white/5 border-white/10 text-slate-300'}`}>
              <Store size={15} /> Vendeur
            </button>
            <button onClick={() => handleRoleChange('livreur')} className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${userRole === 'livreur' ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-white/5 border-white/10 text-slate-300'}`}>
              <Navigation size={15} /> Livreur
            </button>
          </div>
        </div>
      )}

      {/* Corps principal en Largeur Totale 100% */}
      <main className="flex-1 w-full px-2 sm:px-6 lg:px-10 py-4 sm:py-6 space-y-6">
        
        {/* Sélecteur de bureau */}
        <div className="hidden sm:block space-y-2.5 w-full">
          <div className="flex items-center justify-between px-1">
            {/* Titre Système d'Accès Unifié & Sécurisé (Également cliquable en triple clic) */}
            <h3 
              onClick={handleTripleClickAdmin} 
              className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono cursor-pointer hover:text-cyan-400 transition-colors"
              title="Triple clic pour accès sécurisé Admin"
            >
              Système d'Accès Unifié & Sécurisé : Sélectionnez votre espace de travail :
            </h3>
            <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 shadow-sm">
              Espace actif : <b className="uppercase">{userRole === 'home' ? 'Hub Central' : userRole}</b>
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full">
            <button
              onClick={() => handleRoleChange('home')}
              className={`group p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer flex items-center justify-between ${
                userRole === 'home'
                  ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/10 border-purple-400 shadow-[0_0_25px_rgba(168,85,247,0.25)] scale-[1.01]'
                  : isDarkMode ? 'bg-white/5 border-white/10 hover:border-white/30' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${animatingIcon === 'home' ? 'scale-125 rotate-12 text-purple-400' : 'text-slate-300'} ${userRole === 'home' ? 'bg-purple-500/20 text-purple-400' : 'bg-white/5'}`}>
                  <Compass size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black tracking-wide text-white">Hub Central</h4>
                  <p className="text-[10px] text-slate-400">4 Cartes & Accueil</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => handleRoleChange('client')}
              className={`group p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer flex items-center justify-between ${
                userRole === 'client'
                  ? 'bg-gradient-to-r from-[#00E5FF]/20 to-blue-500/10 border-[#00E5FF] shadow-[0_0_25px_rgba(0,229,255,0.25)] scale-[1.01]'
                  : isDarkMode ? 'bg-white/5 border-white/10 hover:border-white/30' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${animatingIcon === 'client' ? 'scale-125 rotate-12 text-[#00E5FF]' : 'text-slate-300'} ${userRole === 'client' ? 'bg-[#00E5FF]/20 text-[#00E5FF]' : 'bg-white/5'}`}>
                  <ShoppingBag size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black tracking-wide text-white">Espace Client</h4>
                  <p className="text-[10px] text-slate-400">Market & Social</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => handleRoleChange('vendeur')}
              className={`group p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer flex items-center justify-between ${
                userRole === 'vendeur'
                  ? 'bg-gradient-to-r from-[#FF7A00]/20 to-amber-500/10 border-[#FF7A00] shadow-[0_0_25px_rgba(255,122,0,0.25)] scale-[1.01]'
                  : isDarkMode ? 'bg-white/5 border-white/10 hover:border-white/30' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${animatingIcon === 'vendeur' ? 'scale-125 rotate-12 text-[#FF7A00]' : 'text-slate-300'} ${userRole === 'vendeur' ? 'bg-[#FF7A00]/20 text-[#FF7A00]' : 'bg-white/5'}`}>
                  <Store size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black tracking-wide text-white">Espace Vendeur</h4>
                  <p className="text-[10px] text-slate-400">Boutique & Stocks</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => handleRoleChange('livreur')}
              className={`group p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer flex items-center justify-between ${
                userRole === 'livreur'
                  ? 'bg-gradient-to-r from-cyan-500/20 to-emerald-500/10 border-cyan-400 shadow-[0_0_25px_rgba(0,229,255,0.25)] scale-[1.01]'
                  : isDarkMode ? 'bg-white/5 border-white/10 hover:border-white/30' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${animatingIcon === 'livreur' ? 'scale-125 rotate-12 text-cyan-400' : 'text-slate-300'} ${userRole === 'livreur' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5'}`}>
                  <Navigation size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black tracking-wide text-white">Espace Livreur</h4>
                  <p className="text-[10px] text-slate-400">Tournées & Terrain</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* CONTENU ACTIF PLEIN ÉCRAN */}
        {userRole === 'home' && (
          <div className="w-full space-y-6 animate-fadeIn bg-transparent border-none p-0 shadow-none">
            {homeSubSection === 'hub' ? (
              <div className="space-y-6 w-full">
                <KoraxScoreCard isDarkMode={isDarkMode} />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                  <div 
                    onClick={() => setHomeSubSection('profile')}
                    className={`group relative p-5 sm:p-6 rounded-3xl backdrop-blur-2xl shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.01] ${
                      isDarkMode ? 'bg-white/[0.04] border border-white/10 hover:border-[#00E5FF]' : 'bg-white border border-slate-200 shadow-md hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="text-2xl p-2.5 rounded-2xl bg-[#00E5FF]/10 text-[#00E5FF]">👤</span>
                      <div>
                        <h3 className="text-sm font-black uppercase tracking-wider">Profil</h3>
                        <p className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Sécurité & Paramètres</p>
                      </div>
                    </div>
                    <p className={`text-[11px] ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      Gérez vos informations d'authentification multi-canal.
                    </p>
                  </div>

                  <div 
                    onClick={() => setHomeSubSection('vendor')}
                    className={`group relative p-5 sm:p-6 rounded-3xl backdrop-blur-2xl shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.01] ${
                      isDarkMode ? 'bg-white/[0.04] border border-white/10 hover:border-[#00E5FF]' : 'bg-white border border-slate-200 shadow-md hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="text-2xl p-2.5 rounded-2xl bg-[#00E5FF]/10 text-[#00E5FF]">🏪</span>
                      <div>
                        <h3 className="text-sm font-black uppercase tracking-wider">Gestion Boutique</h3>
                        <p className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Hub Vendeur</p>
                      </div>
                    </div>
                    <p className={`text-[11px] ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      Gérez vos catalogues, stocks et privilèges d'abonnement.
                    </p>
                  </div>

                  <div 
                    onClick={() => setHomeSubSection('market')}
                    className={`group relative p-5 sm:p-6 rounded-3xl backdrop-blur-2xl shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.01] ${
                      isDarkMode ? 'bg-white/[0.04] border border-white/10 hover:border-[#00E5FF]' : 'bg-white border border-slate-200 shadow-md hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="text-2xl p-2.5 rounded-2xl bg-[#00E5FF]/10 text-[#00E5FF]">🛍️</span>
                      <div>
                        <h3 className="text-sm font-black uppercase tracking-wider">Market</h3>
                        <p className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Boutique en ligne</p>
                      </div>
                    </div>
                    <p className={`text-[11px] ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      Explorez les collections exclusives de vêtements et accessoires.
                    </p>
                  </div>

                  <div 
                    onClick={() => setHomeSubSection('foundation')}
                    className={`group relative p-5 sm:p-6 rounded-3xl backdrop-blur-2xl shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.01] ${
                      isDarkMode ? 'bg-white/[0.04] border border-white/10 hover:border-[#FF7A00]' : 'bg-white border border-slate-200 shadow-md hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="text-2xl p-2.5 rounded-2xl bg-[#FF7A00]/10 text-[#FF7A00]">🤝</span>
                      <div>
                        <h3 className="text-sm font-black uppercase tracking-wider">Fondation HT</h3>
                        <p className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Heaven Terrence</p>
                      </div>
                    </div>
                    <p className={`text-[11px] ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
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
                {homeSubSection === 'profile' && <ProfileHub isDarkMode={isDarkMode} onBack={() => setHomeSubSection('hub')} />}
                {homeSubSection === 'vendor' && <HubVendeurCard isDarkMode={isDarkMode} />}
                {homeSubSection === 'market' && <MarketCatalog isDarkMode={isDarkMode} />}
                {homeSubSection === 'foundation' && <FoundationHub isDarkMode={isDarkMode} />}
              </div>
            )}
          </div>
        )}

        {userRole === 'livreur' && (
          <div className="space-y-6 animate-fadeIn w-full">
            <DeliveryAppHub isDarkMode={isDarkMode} />
          </div>
        )}

        {userRole === 'vendeur' && (
          <div className="space-y-6 animate-fadeIn w-full">
            <div className="p-4 sm:p-8 rounded-3xl bg-[#0A1F44]/90 border border-[#FF7A00]/30 backdrop-blur-2xl space-y-6 shadow-2xl w-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30 shadow-sm">
                    <Store size={24} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black uppercase text-white">Tableau de Bord Vendeur</h2>
                    <p className="text-xs text-slate-400 font-mono">Boutique : {userEmail || 'vendeur_pro@novakorax.com'}</p>
                  </div>
                </div>
                <button 
                  onClick={() => toast.success("Ouverture de la gestion des stocks...")}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-amber-600 text-white font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer flex items-center justify-center gap-2"
                >
                  <Package size={16} /> Gérer mes articles <ArrowRight size={14} />
                </button>
              </div>

              <VendorDashboard isDarkMode={isDarkMode} />
            </div>
          </div>
        )}

        {userRole === 'client' && (
          <div className="space-y-6 animate-fadeIn w-full">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap p-1.5 rounded-2xl bg-black/40 border border-white/10 gap-1 w-full">
              <button
                onClick={() => { setActiveClientTab('market'); toast.info("Affichage : Market"); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
                  activeClientTab === 'market' 
                    ? 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <ShoppingBag size={14} /> Market
              </button>
              <button
                onClick={() => { setActiveClientTab('social'); toast.info("Affichage : Fil Social"); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
                  activeClientTab === 'social' 
                    ? 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Video size={14} /> Social
              </button>
              <button
                onClick={() => { setActiveClientTab('foundation'); toast.info("Affichage : Fondation"); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
                  activeClientTab === 'foundation' 
                    ? 'bg-gradient-to-r from-[#FF7A00] to-amber-600 text-white shadow-[0_0_20px_rgba(255,122,0,0.4)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Heart size={14} /> Fondation
              </button>
              <button
                onClick={() => { setActiveClientTab('reviews'); toast.info("Affichage : Avis"); }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
                  activeClientTab === 'reviews' 
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-600 text-slate-950 shadow-[0_0_20px_rgba(255,191,0,0.4)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Star size={14} /> Avis
              </button>
            </div>

            <div className="p-4 sm:p-8 rounded-3xl bg-[#0A1F44]/90 border border-[#00E5FF]/30 backdrop-blur-2xl space-y-6 shadow-2xl w-full">
              {activeClientTab === 'market' && <MarketCatalog isDarkMode={isDarkMode} />}
              {activeClientTab === 'social' && (
                <div className="space-y-8 w-full">
                  <MultimediaFeed isDarkMode={isDarkMode} />
                  <div className="pt-8 border-t border-white/10 w-full">
                    <h3 className="text-sm font-black uppercase tracking-wider text-white mb-4">Hub Avancé & Social</h3>
                    <AdvancedMarketHub isDarkMode={isDarkMode} />
                  </div>
                </div>
              )}
              {activeClientTab === 'foundation' && <FoundationHub isDarkMode={isDarkMode} />}
              {activeClientTab === 'reviews' && <MarketReviewsHub isDarkMode={isDarkMode} />}
            </div>
          </div>
        )}

      </main>

      {/* Footer Plein Écran */}
      <footer className={`w-full text-center py-5 border-t mt-auto ${isDarkMode ? 'border-white/5 bg-black/30' : 'border-slate-200 bg-slate-100'}`}>
        <p className={`text-[10px] uppercase tracking-widest font-mono ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          NOVAKORAX • Tous droits réservés
        </p>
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

    </div>
  );
}