'use client';

import { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { Sun, Moon, ShieldCheck, Lock, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

// --- IMPORT DES COMPOSANTS D'ONBOARDING & D'AUTHENTIFICATION ---
import RegisterClientModal from '@/components/auth/RegisterClientModal';
import VendorOnboardingForm from '@/components/auth/VendorOnboardingForm';
import CourierRegistrationForm from '@/components/auth/CourierRegistrationForm';
import UnifiedAuthModal from '@/components/auth/UnifiedAuthModal';

// --- IMPORT DE L'ADMIN SUPERHUB & ACTIONS ---
import AdminDashboardPage from '@/app/admin/page';
import { verifyAdminPassword } from '@/app/actions/adminAuth';

export default function LoginPage() {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [onboardingFlow, setOnboardingFlow] = useState<'none' | 'vendor' | 'courier'>('none');
  const [isClientModalOpen, setIsClientModalOpen] = useState<boolean>(false);
  
  // --- ÉTATS POUR LA SÉCURITÉ ADMIN & ACCÈS DIRECT ---
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [adminClickCount, setAdminClickCount] = useState<number>(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsAdminUnlocked(localStorage.getItem('novakorax_admin_unlocked') === 'true');
    }
  }, []);
  
  const handleTripleClickAdmin = 
  () => {
    setAdminClickCount((prev) => {
      const next = prev + 1;
      if (next === 3) {
        setShowAdminModal(true);
        toast.info("🔑 Combinaison secrète détectée ! Saisie du mot de passe admin requise...");
        return 0;
      }
      return next;
    });
  };

  useEffect(() => {
    if (adminClickCount > 0) {
      const timer = setTimeout(() => setAdminClickCount(0), 600); // 600ms window to complete triple click
      return () => clearTimeout(timer);
    }
  }, [adminClickCount]);

  const handleAdminAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await verifyAdminPassword(adminPasswordInput);

    if (res.success) {
      localStorage.setItem('novakorax_admin_unlocked', 'true');
      setIsAdminUnlocked(true);
      setShowAdminModal(false);
      setAdminPasswordInput('');
      toast.success("🔐 Accès Direct Admin autorisé !");
    } else {
      toast.error("❌ Mot de passe administrateur incorrect.");
    }
  };

  // Basculement du thème sombre/clair
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const switchMode = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
  };

  // =========================================================================
  // 🛡️ VUE DIRECTE DU VRAI ADMIN HUB (AVEC LA SIDEBAR ET TOUS LES COMPOSANTS)
  // =========================================================================
  if (isAdminUnlocked) {
    return (
      <div className="min-h-screen relative">
        <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />
        <button
          onClick={() => {
            localStorage.removeItem('novakorax_admin_unlocked');
            setIsAdminUnlocked(false);
            toast.info("Session admin verrouillée.");
          }}
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-2xl bg-red-500/80 hover:bg-red-600 text-white text-xs font-bold shadow-2xl backdrop-blur-md transition-all cursor-pointer border border-red-400/30 flex items-center gap-2"
        >
          <X size={16} /> Verrouiller / Quitter l&apos;Admin
        </button>
        <AdminDashboardPage />
      </div>
    );
  }

  // =========================================================================
  // 🚀 INTERFACES D'ONBOARDING MULTI-RÔLES
  // =========================================================================
  if (onboardingFlow === 'vendor') {
    return (
      <main className={`relative min-h-screen flex items-center justify-center overflow-hidden px-4 py-8 sm:px-6 lg:px-8 transition-colors duration-700 ${
        isDarkMode ? 'bg-[#0A1F44] text-[#F3F4F6]' : 'bg-[#F8FAFC] text-[#1E293B]'
      }`}>
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-40 blur-3xl">
          <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-to-tr from-[#0A1F44] via-[#FF7A00] to-[#00E5FF] animate-pulse duration-1000 transform rotate-12 scale-125 opacity-60" />
        </div>
        <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />
        <div className="relative z-10 w-full max-w-2xl">
          <VendorOnboardingForm onBack={() => setOnboardingFlow('none')} />
        </div>
      </main>
    );
  }

  if (onboardingFlow === 'courier') {
    return (
      <main className={`relative min-h-screen flex items-center justify-center overflow-hidden px-4 py-8 sm:px-6 lg:px-8 transition-colors duration-700 ${
        isDarkMode ? 'bg-[#0A1F44] text-[#F3F4F6]' : 'bg-[#F8FAFC] text-[#1E293B]'
      }`}>
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-40 blur-3xl">
          <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-to-tr from-[#0A1F44] via-[#FF7A00] to-[#00E5FF] animate-pulse duration-1000 transform rotate-12 scale-125 opacity-60" />
        </div>
        <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />
        <div className="relative z-10 w-full max-w-2xl">
          <CourierRegistrationForm onBack={() => setOnboardingFlow('none')} />
        </div>
      </main>
    );
  }

  // =========================================================
  // 🔐 VUE STANDARD DE CONNEXION HAUT STANDING PLEINE LARGEUR
  // =========================================================
  return (
    <main className={`relative min-h-screen-dvh w-full flex flex-col justify-between overflow-x-hidden transition-colors duration-700 ${
      isDarkMode ? 'bg-[#090D16] text-[#F3F4F6]' : 'bg-[#F8FAFC] text-[#1E293B]'
    }`}>
      
      {/* Textile Motion Engine : Fond luxueux animé */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-30 blur-3xl">
        <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-to-tr from-[#090D16] via-[#FF7A00]/20 to-[#00E5FF]/20 animate-pulse duration-1000 transform rotate-12 scale-125" />
        <div className="absolute bottom-0 right-0 w-[150%] h-[150%] bg-gradient-to-bl from-[#00E5FF]/10 via-purple-900/10 to-transparent" />
      </div>

      <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />

      {/* Barre Supérieure Pleine Largeur */}
      <header className={`relative z-20 w-full flex items-center justify-between px-4 sm:px-8 lg:px-12 py-4 border-b backdrop-blur-2xl transition-colors ${
        isDarkMode ? 'bg-[#090D16]/80 border-white/10' : 'bg-white/80 border-slate-200 shadow-sm'
      }`}>
        <div 
          onClick={handleTripleClickAdmin}
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center shadow-[0_0_20px_rgba(0,229,255,0.4)] flex-shrink-0 group-hover:scale-105 transition-transform">
            <ShieldCheck size={20} className="text-slate-950" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-orange-400">
              NOVAKORAX
            </h1>
            <p className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Système d'Accès Unifié & Sécurisé</p>
          </div>
        </div>

        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-2.5 rounded-xl border backdrop-blur-md transition-all shadow-md cursor-pointer ${
            isDarkMode 
              ? 'border-white/10 bg-white/5 text-[#00E5FF] hover:bg-white/10 shadow-[0_0_15px_rgba(0,229,255,0.15)]' 
              : 'border-slate-200 bg-white text-[#FF7A00] hover:bg-slate-50 shadow-sm'
          }`}
          title={isDarkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      {/* Conteneur Principal Pleine Largeur à 2 Colonnes */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 flex-1 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16">
        
        {/* Colonne Gauche : Vitrine de Marque Haut Standing */}
        <div className="w-full lg:w-1/2 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 text-[#00E5FF] text-xs font-mono font-bold uppercase tracking-wider">
            <span>✨ Écosystème Luxury & Humanitaire</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
            L'excellence Streetwear & l'Impact Solidaire.
          </h2>

          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Accédez à votre espace unique : Market officiel, drops certifiés, tableau de bord marchand pro, tournées livreurs et Fondation Heaven Terrence.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 max-w-lg mx-auto lg:mx-0">
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl">
              <span className="text-xl">🛍️</span>
              <h4 className="text-xs font-bold text-white mt-1">Market Drops</h4>
              <p className="text-[10px] text-slate-400">Authenticité 100%</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl">
              <span className="text-xl">🤝</span>
              <h4 className="text-xs font-bold text-white mt-1">Fondation HT</h4>
              <p className="text-[10px] text-slate-400">Micro-dons & Karma</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl col-span-2 sm:col-span-1">
              <span className="text-xl">🚚</span>
              <h4 className="text-xs font-bold text-white mt-1">Fast Delivery</h4>
              <p className="text-[10px] text-slate-400">Dispatch Intelligent</p>
            </div>
          </div>
        </div>

        {/* Colonne Droite : Terminal d'Authentification Haut Standing */}
        <div className="w-full lg:w-1/2 max-w-md sm:max-w-lg">
          <div className={`w-full p-6 sm:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl transition-all duration-500 ${
            isDarkMode 
              ? 'bg-gradient-to-b from-white/[0.07] via-white/[0.03] to-transparent border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)]' 
              : 'bg-white/95 border-slate-200 shadow-xl'
          }`}>
            
            {/* Tabs : Connexion / Inscription avec switch fluide */}
            <div className={`relative grid grid-cols-2 p-1.5 rounded-2xl mb-6 border ${isDarkMode ? 'bg-black/40 border-white/10' : 'bg-slate-100 border-slate-200'}`}>
              <button
                onClick={() => switchMode('login')}
                className={`py-2.5 text-xs font-bold uppercase tracking-wider transition-all rounded-xl cursor-pointer ${
                  authMode === 'login' 
                    ? 'text-white bg-gradient-to-r from-[#FF7A00] to-amber-600 shadow-md' 
                    : isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-black'
                }`}
              >
                Connexion
              </button>
              <button
                onClick={() => switchMode('signup')}
                className={`py-2.5 text-xs font-bold uppercase tracking-wider transition-all rounded-xl cursor-pointer ${
                  authMode === 'signup' 
                    ? 'text-white bg-gradient-to-r from-[#FF7A00] to-amber-600 shadow-md' 
                    : isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-black'
                }`}
              >
                Inscription
              </button>
            </div>

            {/* CONTENU DYNAMIQUE SELON LE MODE */}
            {authMode === 'login' ? (
              <UnifiedAuthModal isDarkMode={isDarkMode} />
            ) : (
              <div className="space-y-3.5 animate-fadeIn">
                <h3 className={`text-xs uppercase tracking-widest text-center font-bold mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Sélectionnez votre profil
                </h3>
                
                <button
                  type="button"
                  onClick={() => setIsClientModalOpen(true)}
                  className="w-full p-4 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 hover:bg-cyan-950/40 text-left transition-all flex items-center justify-between group cursor-pointer shadow-sm hover:scale-[1.01]"
                >
                  <div>
                    <h4 className="text-xs font-black uppercase text-[#00E5FF] tracking-wider">Client Express (&lt;30s)</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Achetez instantanément sur les drops streetwear.</p>
                  </div>
                  <span className="text-xl group-hover:translate-x-1 transition-transform">🛍️</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOnboardingFlow('vendor')}
                  className="w-full p-4 rounded-2xl border border-orange-500/30 bg-orange-950/20 hover:bg-orange-950/40 text-left transition-all flex items-center justify-between group cursor-pointer shadow-sm hover:scale-[1.01]"
                >
                  <div>
                    <h4 className="text-xs font-black uppercase text-[#FF7A00] tracking-wider">Devenir Marchand</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Créez votre shop, gérez vos drops et abonnements.</p>
                  </div>
                  <span className="text-xl group-hover:translate-x-1 transition-transform">🏪</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOnboardingFlow('courier')}
                  className="w-full p-4 rounded-2xl border border-slate-500/30 bg-slate-900/30 hover:bg-slate-900/50 text-left transition-all flex items-center justify-between group cursor-pointer shadow-sm hover:scale-[1.01]"
                >
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-300 tracking-wider">Devenir Coursier</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Livrez pour Novakorax Delivery avec votre véhicule.</p>
                  </div>
                  <span className="text-xl group-hover:translate-x-1 transition-transform">🚲</span>
                </button>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Footer Pleine Largeur */}
      <footer className={`relative z-20 w-full text-center py-4 border-t transition-colors ${
        isDarkMode ? 'border-white/5 bg-black/40' : 'border-slate-200 bg-slate-100'
      }`}>
        <p className={`text-[10px] uppercase tracking-widest font-mono ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          NOVAKORAX • Design System Haut Standing Verrouillé • Tous droits réservés
        </p>
      </footer>

      {/* --- MODALE DE SÉCURITÉ ADMIN (Triple clic) --- */}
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

      {/* --- MODALE D'INSCRIPTION CLIENT EXPRESS --- */}
      <RegisterClientModal 
        isOpen={isClientModalOpen} 
        onClose={() => setIsClientModalOpen(false)} 
        onSuccess={() => {
          setAuthMode('login');
          toast.success("Votre compte client express est prêt. Vous pouvez vous connecter.");
        }}
      />

    </main>
  );
}