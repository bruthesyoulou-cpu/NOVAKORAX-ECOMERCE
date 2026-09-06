'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMultiAuth, AuthChannel } from '@/hooks/useMultiAuth';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import AuthMethodSelector from './AuthMethodSelector';
import ForgotPasswordModal from './ForgotPasswordModal';
import PhoneAuthInput from './PhoneAuthInput';
import OtpVerificationStep from './OtpVerificationStep';
import KoraxLinkModal from './KoraxLinkModal';
import RateLimitCountdownCard from './RateLimitCountdownCard';
import { checkSmsRateLimit, recordSmsRequest } from '@/lib/security/smsRateLimiter';
import { 
  Mail, 
  Lock, 
  Phone, 
  Fingerprint, 
  Grid, 
  Globe, 
  Sparkles, 
  ShieldAlert,
  Loader2,
  Delete,
  CheckCircle,
  Timer
} from 'lucide-react';

// Icône Google SVG (officielle) — Chrome a été retiré de lucide-react
const GoogleIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// Icône Apple SVG (officielle) — Apple a été retiré de lucide-react
const AppleIcon = ({ size = 18, className = '' }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
  </svg>
);


interface UnifiedAuthModalProps {
  isDarkMode?: boolean;
  onSuccess?: (email: string) => void;
}

export default function UnifiedAuthModal({ isDarkMode = true, onSuccess }: UnifiedAuthModalProps) {
  const router = useRouter();
  const {
    loading,
    activeChannel,
    setActiveChannel,
    loginWithEmail,
    sendSmsOtp,
    verifySmsOtp,
    loginWithPin,
    loginWithBiometric
  } = useMultiAuth();

  // Configurer le comportement du clavier virtuel pour qu'il n'obstrue pas les boutons du bas (Overlays Content)
  useEffect(() => {
    if (typeof window !== 'undefined' && 'virtualKeyboard' in navigator) {
      try {
        (navigator as any).virtualKeyboard.overlaysContent = true;
      } catch (e) {
        console.warn("VirtualKeyboard API overlaysContent non supporté.");
      }
    }
  }, []);

  // --- États pour l'authentification classique ---
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showKoraxLinkModal, setShowKoraxLinkModal] = useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number | null>(null);

  // --- États pour l'authentification SMS ---
  const [phoneInput, setPhoneInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState<string | null>(null);
  const [otpTimer, setOtpTimer] = useState(300); // 5 minutes en secondes

  // --- États pour l'authentification PIN (Livreur) ---
  const [pinEmailInput, setPinEmailInput] = useState('');
  const [pinValue, setPinValue] = useState('');

  // Reconnexion intelligente via Google Smart Lock / Credential Manager
  useEffect(() => {
    if (typeof window !== 'undefined' && 'credentials' in navigator) {
      navigator.credentials.get({ password: true, mediation: 'optional' } as any)
        .then((credential: any) => {
          if (credential && credential.type === 'password') {
            setEmailInput(credential.id);
            setPasswordInput(credential.password);
            toast.info(`🔑 Identifiants récupérés (${credential.id}). Connexion...`);
            
            // Auto-connexion immédiate
            loginWithEmail(credential.id, credential.password).then((res) => {
              if (res.success) {
                localStorage.setItem('novakorax_user_session', JSON.stringify({ email: credential.id, role: 'user' }));
                sessionStorage.setItem('novakorax_session_unlocked', 'true');
                sessionStorage.setItem('novakorax_show_login_splash', 'true');
                if (onSuccess) onSuccess(credential.id);
                router.push('/');
              }
            });
          }
        })
        .catch((err) => console.warn("Smart Lock credential retrieve skipped:", err));
    }
  }, []);

  // Déclencheur biométrique automatique si l'onglet Biométrie est ouvert
  useEffect(() => {
    if (activeChannel === 'biometric') {
      handleBiometricLogin();
    }
  }, [activeChannel]);

  // Minuteur pour l'OTP expirable de 5 minutes
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpSent && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    } else if (otpTimer === 0) {
      toast.error("Le code OTP a expiré. Veuillez en demander un nouveau.");
      setOtpSent(false);
      setSimulatedOtp(null);
    }
    return () => clearInterval(interval);
  }, [otpSent, otpTimer]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const [sessionExpired, setSessionExpired] = useState(false);
  const [lastUsedEmail, setLastUsedEmail] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get('reason') === 'session_expired') {
        setSessionExpired(true);
        // Clean url visually
        window.history.replaceState(null, '', '/login');
      }
      const lastSession = localStorage.getItem('novakorax_last_used_email');
      if (lastSession) {
        setLastUsedEmail(lastSession);
        setEmailInput(lastSession);
      }
    }
  }, []);

  // Helper de timeout de sécurité de 5 secondes sur les appels API
  async function withTimeout<T>(promise: Promise<T>, timeoutMs = 5000): Promise<T> {
    return Promise.race([
      promise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Délai de connexion dépassé (Timeout 5s).")), timeoutMs)
      )
    ]);
  }

  // --- SOUMISSIONS ---

  // 1. Email / password
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }
    try {
      const res = await withTimeout(loginWithEmail(emailInput, passwordInput));
      if (res.success) {
        toast.success("🔓 Connexion réussie ! Redirection...");
        const email = emailInput;
        localStorage.setItem('novakorax_user_session', JSON.stringify({ email, role: 'user' }));
        localStorage.setItem('novakorax_last_used_email', email);
        sessionStorage.setItem('novakorax_session_unlocked', 'true');
        sessionStorage.setItem('novakorax_show_login_splash', 'true');

        // Enregistrement Google Credential Manager / Smart Lock
        if (typeof window !== 'undefined' && 'PasswordCredential' in window) {
          try {
            const cred = new (window as any).PasswordCredential({
              id: email,
              password: passwordInput,
              name: email.split('@')[0]
            });
            navigator.credentials.store(cred).catch((err) => console.warn("Google Credential store err:", err));
          } catch (e) {
            console.warn("Credential API non supportée ou erreur d'init :", e);
          }
        }

        if (onSuccess) onSuccess(email);
        setTimeout(() => router.push('/'), 1000);
      } else {
        toast.error(res.error || "Échec de la connexion.");
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur de connexion.");
    }
  };

  // 2. SMS OTP : Envoi
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput) {
      toast.error("Veuillez saisir votre numéro de téléphone au format E.164.");
      return;
    }

    const rateCheck = checkSmsRateLimit(phoneInput);
    if (!rateCheck.allowed) {
      setRateLimitSeconds(54);
      return;
    }

    try {
      const res = await withTimeout(sendSmsOtp(phoneInput));
      if (res.success) {
        recordSmsRequest(phoneInput);
        setOtpSent(true);
        setOtpTimer(300); // Reset timer 5 min
        if (res.otp) {
          setSimulatedOtp(res.otp);
          toast.success(`✨ OTP envoyé par SMS ! (Simulé : ${res.otp})`, { duration: 8000 });
        } else {
          toast.success("✨ OTP envoyé par SMS !");
        }
      } else {
        toast.error(res.error || "Impossible d'envoyer l'OTP.");
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur réseau d'envoi OTP.");
    }
  };

  // 2. SMS OTP : Vérification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast.error("Veuillez saisir un code à 6 chiffres.");
      return;
    }
    try {
      const res = await withTimeout(verifySmsOtp(phoneInput, otpCode));
      if (res.success && res.user) {
        toast.success("🔓 Authentification OTP validée ! Redirection...");
        localStorage.setItem('novakorax_user_session', JSON.stringify({ email: res.user.email, role: 'user' }));
        sessionStorage.setItem('novakorax_session_unlocked', 'true');
        sessionStorage.setItem('novakorax_show_login_splash', 'true');
        if (onSuccess) onSuccess(res.user.email);
        setTimeout(() => router.push('/'), 1000);
      } else {
        toast.error(res.error || "Code OTP invalide.");
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur de validation OTP.");
    }
  };

  // 3. Social OAuth (Google & Apple PKCE)
  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    toast.loading(`Redirection vers ${provider.toUpperCase()} (OAuth 2.0 + PKCE)...`, { id: 'social-login' });
    try {
      const redirectUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/auth/callback`
        : 'https://novakorax.com/auth/callback';

      const options: any = {
        redirectTo: redirectUrl,
      };

      if (provider === 'google') {
        options.queryParams = { access_type: 'offline', prompt: 'consent' };
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options
      });

      if (error) {
        toast.error(`Configuration OAuth ${provider.toUpperCase()} requise : ${error.message}`, { id: 'social-login' });
      } else if (data?.url) {
        // Redirection explicite vers l'URL de consentement Google/Apple
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast.error(`Erreur de connexion OAuth ${provider} : ${err.message || 'Vérifiez la configuration Supabase'}`, { id: 'social-login' });
    }
  };

  // 4. Biométrique (Passkey/FIDO2)
  const handleBiometricLogin = async () => {
    toast.loading("🔐 Communication avec l'authentificateur biométrique...", { id: 'bio-login' });
    try {
      const res = await withTimeout(loginWithBiometric());
      if (res.success) {
        toast.success("🔓 Authentification biométrique validée !", { id: 'bio-login' });
        const email = res.email || 'biometric.user@novakorax.com';
        localStorage.setItem('novakorax_user_session', JSON.stringify({ email, role: 'user' }));
        sessionStorage.setItem('novakorax_session_unlocked', 'true');
        sessionStorage.setItem('novakorax_show_login_splash', 'true');
        if (onSuccess) onSuccess(email);
        setTimeout(() => router.push('/'), 1000);
      } else {
        toast.error(res.error || "Échec de l'authentification biométrique.", { id: 'bio-login' });
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur biométrique.", { id: 'bio-login' });
    }
  };

  // 5. PIN - Clavier Virtuel
  const handlePinKeyPress = (digit: string) => {
    if (pinValue.length < 6) {
      setPinValue((prev) => prev + digit);
    }
  };

  const handlePinDelete = () => {
    setPinValue((prev) => prev.slice(0, -1));
  };

  const handlePinSubmit = async () => {
    if (!pinEmailInput) {
      toast.error("Veuillez saisir votre adresse e-mail.");
      return;
    }
    if (pinValue.length < 4 || pinValue.length > 6) {
      toast.error("Le code PIN doit comporter entre 4 et 6 chiffres.");
      return;
    }

    toast.loading("Vérification du code PIN...", { id: 'pin-auth' });
    try {
      const res = await withTimeout(loginWithPin(pinEmailInput, pinValue));
      if (res.success && res.user) {
        toast.success("🔓 Code PIN validé. Connexion autorisée !", { id: 'pin-auth' });
        localStorage.setItem('novakorax_user_session', JSON.stringify({ email: res.user.email, role: 'user' }));
        sessionStorage.setItem('novakorax_session_unlocked', 'true');
        sessionStorage.setItem('novakorax_show_login_splash', 'true');
        if (onSuccess) onSuccess(res.user.email);
        setTimeout(() => router.push('/'), 1000);
      } else {
        toast.error(res.error || "Code PIN invalide.", { id: 'pin-auth' });
        setPinValue(''); // Effacer le PIN en cas d'erreur
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur réseau PIN.", { id: 'pin-auth' });
      setPinValue('');
    }
  };

  // Rendu de l'onglet actif
  const renderTabContent = () => {
    switch (activeChannel) {
      case 'classic':
        return (
          <form onSubmit={handleEmailSubmit} className="space-y-4 animate-fadeIn">
            {sessionExpired && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 mb-4 animate-slideIn flex flex-col gap-3">
                <div className="flex items-center gap-3 text-amber-500">
                  <ShieldAlert size={20} />
                  <p className="text-sm font-bold">Session expirée par mesure de sécurité.</p>
                </div>
                {lastUsedEmail && (
                  <button
                    type="button"
                    onClick={handleBiometricLogin}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
                  >
                    <Fingerprint size={18} />
                    👆 Reconnexion Rapide (Touch ID / Face ID)
                  </button>
                )}
              </div>
            )}
            <div>
              <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="contact@novakorax.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                    isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className={`block text-xs uppercase tracking-wider font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Mot de passe
                </label>
                <button 
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-xs text-[#00E5FF] cursor-pointer hover:underline bg-transparent border-0 font-medium"
                >
                  Oublié ?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                    isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-sm tracking-wide uppercase hover:opacity-95 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] disabled:opacity-50 cursor-pointer flex justify-center items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>

            {/* Separateur OU */}
            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-white/10 w-full" />
              <span className="bg-[#0E244E] px-3 text-[10px] uppercase font-mono text-slate-400">ou</span>
              <div className="border-t border-white/10 w-full" />
            </div>

            {/* Boutons Social OAuth & Korax Link SSO */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowKoraxLinkModal(true)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF]/20 to-purple-500/20 border border-[#00E5FF]/40 text-[#00E5FF] font-bold text-xs uppercase flex items-center justify-center gap-2 hover:scale-[1.01] transition-all cursor-pointer shadow-md"
              >
                <Sparkles size={16} className="text-[#00E5FF]" /> Se connecter via Korax Link SSO
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <GoogleIcon size={16} /> Google
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialLogin('apple')}
                  className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <AppleIcon size={16} /> Apple
                </button>
              </div>
            </div>
          </form>
        );

      case 'sms':
        return (
          <div className="space-y-4 animate-fadeIn">
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <PhoneAuthInput
                  value={phoneInput}
                  onChange={(fullE164) => setPhoneInput(fullE164)}
                  isDarkMode={isDarkMode}
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#0A1F44] text-white font-black text-sm tracking-wide uppercase hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer flex justify-center items-center gap-2"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  Obtenir mon code OTP →
                </button>
              </form>
            ) : (
              <OtpVerificationStep
                phoneNumber={phoneInput}
                isDarkMode={isDarkMode}
                onBack={() => setOtpSent(false)}
                onSuccess={(user) => {
                  if (onSuccess) onSuccess(user?.email || phoneInput);
                  router.push('/');
                }}
              />
            )}
          </div>
        );

      case 'social':
        return (
          <div className="space-y-3.5 animate-fadeIn">
            <p className={`text-[10px] uppercase tracking-widest text-center mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Sélectionnez votre identifiant social
            </p>
            <button 
              onClick={() => handleSocialLogin('google')}
              className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl border text-sm font-semibold transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer ${
                isDarkMode ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <GoogleIcon size={18} /> Se connecter avec Google
            </button>
            <button 
              onClick={() => handleSocialLogin('apple')}
              className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl border text-sm font-semibold transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer ${
                isDarkMode ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <AppleIcon size={18} className={isDarkMode ? 'text-white' : 'text-slate-900'} /> Se connecter avec Apple
            </button>
            <button 
              onClick={() => handleSocialLogin('novakorax' as any)}
              className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl border text-sm font-semibold transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer ${
                isDarkMode ? 'border-white/10 bg-white/5 text-white hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <Globe size={18} className="text-[#00E5FF]" /> Se connecter via Korax Link
            </button>
          </div>
        );

      case 'biometric':
        return (
          <div className="flex flex-col items-center justify-center py-4 space-y-5 animate-fadeIn">
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-[#00E5FF] flex items-center justify-center bg-[#00E5FF]/10 overflow-hidden shadow-[0_0_25px_rgba(0,229,255,0.3)] animate-pulse">
              <Fingerprint size={48} className="text-[#00E5FF]" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00E5FF]/20 to-transparent animate-bounce" />
            </div>
            <div className="text-center space-y-1">
              <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Passkey biométrique FIDO2
              </h4>
              <p className={`text-[10px] max-w-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Vérifiez votre identité à l&apos;aide de Windows Hello, Touch ID, Face ID ou de votre clé de sécurité.
              </p>
            </div>
            <button 
              onClick={handleBiometricLogin}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider hover:bg-[#00c4db] active:scale-[0.98] transition-all shadow-lg cursor-pointer flex justify-center items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Activer le Scan Biométrique
            </button>
          </div>
        );

      case 'pin':
        return (
          <div className="space-y-4 animate-fadeIn">
            <div className="space-y-3">
              <div>
                <label className={`block text-xs uppercase tracking-wider font-semibold mb-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Adresse e-mail livreur
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 text-slate-400" size={14} />
                  <input
                    type="email"
                    required
                    value={pinEmailInput}
                    onChange={(e) => setPinEmailInput(e.target.value)}
                    placeholder="livreur@novakorax.com"
                    className={`w-full pl-9 pr-3 py-2 rounded-lg border text-xs focus:outline-none focus:border-[#00E5FF] transition-all ${
                      isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Indicateur de saisie du PIN */}
              <div className="space-y-1.5 text-center">
                <label className={`block text-[10px] uppercase tracking-widest font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Code PIN de Sécurité
                </label>
                <div className="flex justify-center gap-2.5 py-1">
                  {[...Array(6)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                        i < pinValue.length 
                          ? 'bg-[#FF7A00] border-[#FF7A00] scale-110 shadow-[0_0_8px_rgba(255,122,0,0.6)]' 
                          : isDarkMode 
                          ? 'bg-transparent border-white/20' 
                          : 'bg-transparent border-slate-300'
                      }`}
                    />
                  ))}
                </div>
                {pinEmailInput && (
                  <p className="text-[9px] text-[#00E5FF] font-mono opacity-80">
                    💡 Premier essai ? Le PIN sera configuré comme PIN par défaut.
                  </p>
                )}
              </div>
            </div>

            {/* Pavé Numérique Virtuel Numpad */}
            <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handlePinKeyPress(digit)}
                  className={`py-3.5 rounded-xl text-lg font-black transition-all active:scale-90 cursor-pointer ${
                    isDarkMode 
                      ? 'bg-white/5 border border-white/5 text-white hover:bg-white/10' 
                      : 'bg-slate-100 border border-slate-200 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={handlePinDelete}
                className={`py-3.5 rounded-xl flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                  isDarkMode ? 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20' : 'bg-red-50 border border-red-100 text-red-500 hover:bg-red-100'
                }`}
                title="Effacer"
              >
                <Delete size={20} />
              </button>
              <button
                type="button"
                onClick={() => handlePinKeyPress('0')}
                className={`py-3.5 rounded-xl text-lg font-black transition-all active:scale-90 cursor-pointer ${
                  isDarkMode 
                    ? 'bg-white/5 border border-white/5 text-white hover:bg-white/10' 
                    : 'bg-slate-100 border border-slate-200 text-slate-800 hover:bg-slate-200'
                }`}
              >
                0
              </button>
              <button
                type="button"
                onClick={handlePinSubmit}
                disabled={loading || pinValue.length < 4}
                className={`py-3.5 rounded-xl flex items-center justify-center font-bold text-xs uppercase tracking-wider transition-all active:scale-90 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isDarkMode 
                    ? 'bg-[#00E5FF] text-slate-950 hover:bg-[#00c4db] shadow-[0_0_12px_rgba(0,229,255,0.2)]' 
                    : 'bg-[#00E5FF] text-slate-950 hover:bg-[#00c4db] shadow-md'
                }`}
              >
                Valider
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Sélecteur de canal d'authentification à 5 onglets */}
      <AuthMethodSelector
        activeChannel={activeChannel}
        setActiveChannel={setActiveChannel}
        onClearInputs={() => {
          setOtpCode('');
          setPinValue('');
        }}
      />

      {/* Décompte Anti-Brute Force Intercepté (Erreur 429) */}
      {rateLimitSeconds !== null && rateLimitSeconds > 0 && (
        <RateLimitCountdownCard
          initialSeconds={rateLimitSeconds}
          onFinish={() => setRateLimitSeconds(null)}
          onReset={() => setRateLimitSeconds(null)}
        />
      )}

      {/* Contenu principal de l'onglet actif */}
      <div className={`p-5 rounded-2xl border ${
        isDarkMode ? 'bg-black/20 border-white/5' : 'bg-slate-50/50 border-slate-100'
      }`}>
        {renderTabContent()}
      </div>

      {/* Modale Mot de Passe Oublié (Anti-Énumération) */}
      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        initialEmail={emailInput}
        isDarkMode={isDarkMode}
      />

      {/* Modale Korax Link SSO (QR Code & Magic Link) */}
      <KoraxLinkModal
        isOpen={showKoraxLinkModal}
        onClose={() => setShowKoraxLinkModal(false)}
        onSuccess={onSuccess}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
