'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Toaster, toast } from 'sonner';
import { Sun, Moon, ShieldCheck, Lock, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

// --- IMPORT DE TON VRAI COMPOSANT ADMIN COMPLET (CONTENANT LA SIDEBAR ET TOUTES LES SECTIONS) ---
import AdminDashboardPage from '@/app/admin/page';
import { verifyAdminPassword } from '@/app/actions/adminAuth';

type AuthFormData = {
  name?: string;
  email: string;
  password: string;
  confirmPassword?: string;
};

export default function LoginPage() {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [loginMethod, setLoginMethod] = useState<string>('classic');
  
  // --- ÉTATS POUR LA SÉCURITÉ ADMIN & ACCÈS DIRECT ---
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>('');
  
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsAdminUnlocked(localStorage.getItem('novakorax_admin_unlocked') === 'true');
    }
  }, []);
  
  const handleTripleClickAdmin = () => {
    setShowAdminModal(true);
  };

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

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AuthFormData>();

  // useEffect unique dédié uniquement au basculement du thème sombre/clair
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const onSubmit = async (data: AuthFormData) => {
    if (authMode === 'signup' && data.password !== data.confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas.");
      return;
    }

    const adminCheck = await verifyAdminPassword(data.password);
    if (adminCheck.success) {
      localStorage.setItem('novakorax_admin_unlocked', 'true');
      setIsAdminUnlocked(true);
      toast.success("🔐 Accès Administrateur direct autorisé !");
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    if (authMode === 'login') {
      toast.success("Connexion réussie ! Redirection...");
    } else {
      toast.success("Compte créé avec succès !");
    }
    
    localStorage.setItem('novakorax_user_session', JSON.stringify({ email: data.email, role: 'user' }));
    setTimeout(() => {
      router.push('/');
    }, 1000);
  };

  const switchMode = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    reset();
  };

  const handleBiometricSuccess = (methodName: string) => {
    toast.success(`${methodName} authentifié ! Redirection...`);
    localStorage.setItem('novakorax_user_session', JSON.stringify({ email: 'bietric.user@novakorax.com', role: 'user' }));
    setTimeout(() => {
      router.push('/');
    }, 1000);
  };

  // =========================================================================
  // 🛡️ VUE DIRECTE DU VRAI ADMIN HUB (AVEC LA SIDEBAR ET TOUS LES COMPOSANTS)
  // =========================================================================
  if (isAdminUnlocked) {
    return (
      <div className="min-h-screen relative">
        <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />
        {/* Bouton de verrouillage rapide pour quitter le panneau admin si besoin */}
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

  // =========================================================
  // 🔐 VUE STANDARD DE CONNEXION AVEC TRIPLE CLIC ACTIF
  // =========================================================
  return (
    <main className={`relative min-h-screen flex items-center justify-center overflow-hidden px-4 py-8 sm:px-6 lg:px-8 transition-colors duration-700 ${
      isDarkMode ? 'bg-[#0A1F44] text-[#F3F4F6]' : 'bg-[#F8FAFC] text-[#1E293B]'
    }`}>
      
      {/* Textile Motion Engine : Fond animé vagues lumineuses */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-40 blur-3xl">
        <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-to-tr from-[#0A1F44] via-[#FF7A00] to-[#00E5FF] animate-pulse duration-1000 transform rotate-12 scale-125 opacity-60" />
        <div className="absolute top-1/4 -right-1/4 w-[150%] h-[150%] bg-gradient-to-bl from-[#FF7A00] to-[#0A1F44] animate-ping duration-1000 opacity-30" />
      </div>

      <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />

      {/* Icône discrète pour le basculement du thème en haut à droite */}
      <button 
        onClick={() => setIsDarkMode(!isDarkMode)}
        className={`absolute top-4 right-4 sm:top-6 sm:right-6 z-20 p-2.5 sm:p-3 rounded-full border backdrop-blur-md transition-all shadow-lg cursor-pointer ${
          isDarkMode 
            ? 'border-white/10 bg-black/40 text-[#00E5FF] hover:bg-black/60 shadow-[0_0_15px_rgba(0,229,255,0.2)]' 
            : 'border-black/10 bg-white/60 text-[#FF7A00] hover:bg-white/80 shadow-md'
        }`}
        title={isDarkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
      >
        {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Panel principal aux proportions adaptatives et responsives */}
      <div className={`relative z-10 w-full max-w-md sm:max-w-lg p-6 sm:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl transition-all duration-500 ${
        isDarkMode ? 'bg-[#0A1F44]/80 border-white/10 shadow-black/80' : 'bg-white/90 border-slate-200 shadow-slate-300/50'
      }`}>
        
        {/* Logo NOVAKORAX avec glow pulsé (Triple clic activé) */}
        <div 
          onClick={handleTripleClickAdmin}
          className="text-center space-y-2 mb-6 cursor-pointer select-none group"
        >
          <h1 className="text-3xl sm:text-4xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-[#0A1F44] animate-pulse group-hover:scale-105 transition-transform">
            NOVAKORAX
          </h1>
          <p 
            onClick={handleTripleClickAdmin}
            className={`text-[10px] sm:text-[11px] uppercase tracking-[0.25em] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}
          >
            Système d&apos;Accès Unifié & Sécurisé
          </p>
        </div>

        {/* Tabs : Connexion / Inscription avec switch animé */}
        <div className={`relative grid grid-cols-2 p-1 rounded-2xl mb-6 border ${isDarkMode ? 'bg-black/40 border-white/10' : 'bg-slate-100 border-slate-200'}`}>
          <button
            onClick={() => switchMode('login')}
            className={`relative z-10 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors rounded-xl cursor-pointer ${
              authMode === 'login' ? 'text-white bg-gradient-to-r from-[#FF7A00] to-[#0A1F44] shadow-md' : isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-black'
            }`}
          >
            Connexion
          </button>
          <button
            onClick={() => switchMode('signup')}
            className={`relative z-10 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors rounded-xl cursor-pointer ${
              authMode === 'signup' ? 'text-white bg-gradient-to-r from-[#FF7A00] to-[#0A1F44] shadow-md' : isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-black'
            }`}
          >
            Inscription
          </button>
        </div>

        {/* Options de méthodes d'authentification avancées */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2 mb-6">
          {[
            { id: 'classic', label: 'Classic', icon: '✉️' },
            { id: 'face', label: 'Facial', icon: '👤' },
            { id: 'gesture', label: 'Gestuel', icon: '✍️' },
            { id: 'qrcode', label: 'QR Code', icon: '📱' },
            { id: 'fingerprint', label: 'Tactile', icon: '👆' },
          ].map((method) => (
            <button
              key={method.id}
              onClick={() => setLoginMethod(method.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border text-[9px] sm:text-[10px] font-medium transition-all transform hover:scale-105 cursor-pointer ${
                loginMethod === method.id
                  ? 'border-[#00E5FF] bg-[#00E5FF]/10 text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]'
                  : isDarkMode
                  ? 'border-white/5 bg-white/5 text-slate-400 hover:border-white/20'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
              }`}
            >
              <span className="text-sm sm:text-base mb-1">{method.icon}</span>
              <span className="truncate w-full text-center">{method.label}</span>
            </button>
          ))}
        </div>

        {/* Formulaire Classique & Champs Dynamiques */}
        {loginMethod === 'classic' && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {authMode === 'signup' && (
              <div>
                <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Nom complet
                </label>
                <input
                  type="text"
                  {...register('name', { required: "Le nom est requis" })}
                  placeholder="Malonga Youlou"
                  className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                    isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>
            )}

            <div>
              <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                Adresse e-mail
              </label>
              <input
                type="email"
                {...register('email', { required: "L'e-mail est requis" })}
                placeholder="contact@novakorax.com"
                className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                  isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
              />
              {errors.email && <span className="text-[10px] text-red-400 mt-1 block">{errors.email.message}</span>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className={`block text-xs uppercase tracking-wider font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Mot de passe
                </label>
                {authMode === 'login' && (
                  <span 
                    onClick={() => toast.info("Procédure de récupération envoyée")}
                    className="text-xs text-[#00E5FF] cursor-pointer hover:underline"
                  >
                    Oublié ?
                  </span>
                )}
              </div>
              <input
                type="password"
                {...register('password', { required: "Mot de passe requis", minLength: { value: 6, message: "6 caractères minimum" } })}
                placeholder="••••••••"
                className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                  isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
              />
              {errors.password && <span className="text-[10px] text-red-400 mt-1 block">{errors.password.message}</span>}
            </div>

            {authMode === 'signup' && (
              <div>
                <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Confirmation du mot de passe
                </label>
                <input
                  type="password"
                  {...register('confirmPassword', { required: "Confirmation requise" })}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                    isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>
            )}

            {/* Bouton principal avec effet de glow turquoise */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-sm tracking-wide uppercase hover:opacity-95 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Traitement...' : authMode === 'signup' ? 'Créer mon compte & Accéder à l&apos;App' : 'Se connecter'}
            </button>
          </form>
        )}

        {/* Option Connexion Faciale */}
        {loginMethod === 'face' && (
          <div className="flex flex-col items-center justify-center py-6 space-y-4">
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-[#00E5FF] flex items-center justify-center bg-[#00E5FF]/10 overflow-hidden shadow-[0_0_25px_rgba(0,229,255,0.3)] animate-pulse">
              <span className="text-4xl">👤</span>
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00E5FF]/30 to-transparent animate-bounce" />
            </div>
            <p className={`text-xs text-center max-w-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Alignez votre visage dans le scanneur biométrique intelligent.
            </p>
            <button 
              onClick={() => handleBiometricSuccess("Authentification faciale")}
              className="w-full py-3 rounded-xl bg-[#00E5FF] text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-[#00c4db] transition-colors shadow-lg cursor-pointer"
            >
              Lancer le scan facial & Entrer
            </button>
          </div>
        )}

        {/* Option Déverrouillage Gestuel */}
        {loginMethod === 'gesture' && (
          <div className="flex flex-col items-center justify-center py-4 space-y-4">
            <div className={`w-full h-44 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative cursor-crosshair ${
              isDarkMode ? 'border-white/20 bg-black/40' : 'border-slate-300 bg-slate-50'
            }`}>
              <div className="grid grid-cols-3 gap-6 my-auto">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((dot) => (
                  <div key={dot} className="w-3 h-3 rounded-full bg-[#00E5FF]/60 border border-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.5)]" />
                ))}
              </div>
              <span className={`absolute bottom-2 text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Tracez votre schéma de sécurité
              </span>
            </div>
            <button 
              onClick={() => handleBiometricSuccess("Schéma gestuel")}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-white font-bold text-xs uppercase tracking-wider shadow-md hover:opacity-90 cursor-pointer"
            >
              Valider le tracé & Entrer
            </button>
          </div>
        )}

        {/* Option QR Code */}
        {loginMethod === 'qrcode' && (
          <div className="flex flex-col items-center justify-center py-2 space-y-4">
            <div className={`p-4 rounded-2xl border bg-white shadow-inner animate-pulse ${
              isDarkMode ? 'border-white/10' : 'border-slate-200'
            }`}>
              <div className="w-32 h-32 bg-slate-950 rounded-lg flex items-center justify-center text-[#00E5FF] text-xs font-mono tracking-widest">
                [NOVAKORAX QR]
              </div>
            </div>
            <p className={`text-xs text-center max-w-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Scannez ce QR Code crypté avec votre application mobile NOVAKORAX.
            </p>
            <button 
              onClick={() => handleBiometricSuccess("QR Code")}
              className="w-full py-3 rounded-xl bg-[#00E5FF] text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-[#00c4db] transition-colors shadow-lg cursor-pointer"
            >
              Simuler Scan & Entrer
            </button>
          </div>
        )}

        {/* Option Empreinte Digitale */}
        {loginMethod === 'fingerprint' && (
          <div className="flex flex-col items-center justify-center py-6 space-y-4">
            <div className="w-24 h-24 rounded-full border-2 border-[#FF7A00] flex items-center justify-center bg-[#FF7A00]/10 shadow-[0_0_20px_rgba(255,122,0,0.4)] animate-pulse">
              <span className="text-4xl">🫲</span>
            </div>
            <p className={`text-xs text-center max-w-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Posez votre doigt sur le capteur biométrique de votre appareil.
            </p>
            <button 
              onClick={() => handleBiometricSuccess("Empreinte digitale")}
              className="w-full py-3 rounded-xl bg-[#FF7A00] text-white font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-colors shadow-lg cursor-pointer"
            >
              Scanner l&apos;empreinte & Entrer
            </button>
          </div>
        )}

        {/* Connexion avec Google & Réseaux Sociaux */}
        <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
          <p className={`text-[10px] uppercase tracking-widest text-center ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Ou continuer avec
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button 
              onClick={() => handleBiometricSuccess("Connexion Google")}
              className={`flex items-center justify-center py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                isDarkMode ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <span className="mr-1.5">🌐</span> Google
            </button>
            <button 
              onClick={() => handleBiometricSuccess("Connexion Apple")}
              className={`flex items-center justify-center py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                isDarkMode ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <span className="mr-1.5"></span> Apple
            </button>
            <button 
              onClick={() => handleBiometricSuccess("Connexion Social")}
              className={`flex items-center justify-center py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                isDarkMode ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <span className="mr-1.5">🔗</span> Social
            </button>
          </div>
        </div>

      </div>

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

    </main>
  );
}