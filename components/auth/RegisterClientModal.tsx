'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { 
  X, 
  User, 
  Mail, 
  Lock, 
  CheckCircle, 
  Eye, 
  EyeOff, 
  Maximize2, 
  Minimize2, 
  Sparkles,
  Zap,
  Sliders,
  Maximize,
  Minimize
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { signupSchema } from '@/lib/validations/authValidation';
import { setSessionCookies } from '@/app/actions/authActions';
import { triggerHapticClick } from '@/utils/haptic';

type RegisterClientModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

type FormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  legalConsent: boolean;
};

export type ModalSize = 'compact' | 'standard' | 'expanded';

export default function RegisterClientModal({ isOpen, onClose, onSuccess }: RegisterClientModalProps) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [modalSize, setModalSize] = useState<ModalSize>('standard');
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>();

  const passwordValue = watch('password') || '';
  
  // Charger la taille mémorisée
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nkx_auth_modal_size') as ModalSize;
      if (saved && ['compact', 'standard', 'expanded'].includes(saved)) {
        setModalSize(saved);
      }
    }
  }, []);

  const changeModalSize = (size: ModalSize) => {
    triggerHapticClick();
    setModalSize(size);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_auth_modal_size', size);
    }
    const labelMap: Record<ModalSize, string> = {
      compact: '🔹 Mode Réduit (Mini-Widget)',
      standard: '🔸 Mode Normal (Standard)',
      expanded: '⚡ Mode Agrandir (Grand Format 2 Colonnes)',
    };
    toast.info(labelMap[size], { duration: 2000 });
  };

  // Règles strictes de mot de passe (10+ car., maj/min, chiffre, spéc.)
  const hasMinLength = passwordValue.length >= 10;
  const hasUpperAndLower = /[A-Z]/.test(passwordValue) && /[a-z]/.test(passwordValue);
  const hasDigit = /[0-9]/.test(passwordValue);
  const hasSpecial = /[^A-Za-z0-9]/.test(passwordValue);
  const isPasswordValid = hasMinLength && hasUpperAndLower && hasDigit && hasSpecial;

  if (!isOpen) return null;

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      // 1. Validation avec Zod
      const parsed = signupSchema.safeParse(data);
      if (!parsed.success) {
        const errorMsg = parsed.error.errors[0]?.message || "Données invalides";
        toast.error(`❌ ${errorMsg}`);
        setLoading(false);
        return;
      }

      // 2. Inscription Supabase
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            nickname: data.name,
            first_name: data.name.split(' ')[0] || '',
            last_name: data.name.split(' ').slice(1).join(' ') || '',
          }
        }
      });

      if (authError) {
        toast.error(`❌ Erreur: ${authError.message}`);
        setLoading(false);
        return;
      }

      if (authData.session) {
        await setSessionCookies(
          authData.session.access_token,
          authData.session.refresh_token,
          data.email
        );
        
        // Tracabilité CDP / RGPD
        try {
          await supabase.from('user_legal_consents').insert({
            user_id: authData.user?.id,
            accepted_terms_version: 'v1.0',
            accepted_privacy_version: 'v1.0',
            user_agent: navigator.userAgent
          });
        } catch (err) {}
      }

      toast.success("✨ Inscription client express réussie !");
      localStorage.setItem('novakorax_user_session', JSON.stringify({ email: data.email, role: 'client' }));
      reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error("❌ Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  // Largeur dynamique selon modalSize
  const widthClass = {
    compact: 'max-w-sm',
    standard: 'max-w-lg',
    expanded: 'max-w-3xl',
  }[modalSize];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div 
        className={`relative w-full ${widthClass} my-auto rounded-3xl border border-cyan-500/40 bg-[#0A1F44]/95 text-white shadow-[0_0_60px_rgba(0,229,255,0.25)] max-h-[calc(100dvh-1.5rem)] flex flex-col overflow-hidden transition-all duration-300 ease-out`}
      >
        
        {/* ════════════════════════════════════════════════════════════════════
            BARRE D'OUTILS HOLOGRAPHIQUE ULTRA-PROÉMINENTE (RÉDUIRE / NORMAL / AGRANDIR)
        ════════════════════════════════════════════════════════════════════ */}
        <div className="sticky top-0 z-30 flex items-center justify-between px-3 sm:px-6 py-2.5 sm:py-3 border-b border-cyan-500/20 bg-[#071530]/95 backdrop-blur-2xl">
          
          {/* Badge Holographique du Statut Actuel */}
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400 shadow-[0_0_8px_#00E5FF]"></span>
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-black">
                {modalSize === 'compact' ? 'Format : Réduit (Mini)' : modalSize === 'expanded' ? 'Format : Grand (2-Cols)' : 'Format : Normal'}
              </span>
              <span className="text-[8px] font-mono text-slate-400 hidden sm:inline">
                Mode Dynamique Cyber
              </span>
            </div>
          </div>

          {/* Groupe de Boutons Futuristes de Contrôle */}
          <div className="flex items-center gap-1 sm:gap-1.5 p-1 rounded-2xl bg-black/70 border border-cyan-500/40 shadow-[0_0_20px_rgba(0,229,255,0.2)]">
            
            {/* 1. Bouton Réduire / Mode Compact */}
            <button
              type="button"
              onClick={() => changeModalSize('compact')}
              className={`px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                modalSize === 'compact'
                  ? 'bg-cyan-500/30 text-[#00E5FF] border border-cyan-400 shadow-[0_0_12px_rgba(0,229,255,0.5)] scale-105'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
              title="Réduire en mode Mini-Widget compact"
            >
              <Minimize2 size={14} className={modalSize === 'compact' ? 'text-[#00E5FF] animate-pulse' : 'text-slate-400'} />
              <span className="text-[9.5px] font-bold">Réduire</span>
            </button>

            {/* 2. Bouton Format Normal */}
            <button
              type="button"
              onClick={() => changeModalSize('standard')}
              className={`px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                modalSize === 'standard'
                  ? 'bg-amber-500/30 text-amber-300 border border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)] scale-105'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
              title="Format Normal équilibré"
            >
              <Zap size={14} className={modalSize === 'standard' ? 'text-amber-400 animate-pulse' : 'text-slate-400'} />
              <span className="text-[9.5px] font-bold">Normal</span>
            </button>

            {/* 3. Bouton Agrandir / Grand Format 2 Colonnes */}
            <button
              type="button"
              onClick={() => changeModalSize('expanded')}
              className={`px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                modalSize === 'expanded'
                  ? 'bg-gradient-to-r from-cyan-500/40 to-blue-600/40 text-cyan-200 border border-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.5)] scale-105'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
              title="Agrandir en Grand Format (2 Colonnes spacieuses)"
            >
              <Maximize2 size={14} className={modalSize === 'expanded' ? 'text-cyan-300 animate-pulse' : 'text-slate-400'} />
              <span className="text-[9.5px] font-bold">Agrandir</span>
            </button>

            {/* 4. Séparateur & Bouton Fermer */}
            <div className="w-[1px] h-5 bg-white/20 mx-0.5" />
            <button 
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-red-500/20 text-slate-400 hover:text-red-300 hover:border-red-500/40 border border-transparent transition-all cursor-pointer"
              title="Fermer la fenêtre"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Zone défilable interne */}
        <div className={`overflow-y-auto pr-1 max-h-full scrollbar-thin scrollbar-thumb-cyan-500/40 scrollbar-track-transparent ${
          modalSize === 'compact' ? 'p-3.5 sm:p-4 space-y-2' : modalSize === 'expanded' ? 'p-6 sm:p-8 space-y-4' : 'p-4 sm:p-6 space-y-3'
        }`}>
          
          {/* En-tête Dynamique */}
          <div className="text-center space-y-1 mb-1">
            <div className={`inline-flex rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[#00E5FF] animate-pulse ${
              modalSize === 'compact' ? 'p-1.5 mb-0.5' : 'p-2 mb-1'
            }`}>
              <CheckCircle size={modalSize === 'compact' ? 18 : 24} />
            </div>
            <h2 className={`font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-amber-300 to-[#FF7A00] ${
              modalSize === 'compact' ? 'text-base sm:text-lg' : modalSize === 'expanded' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
            }`}>
              Inscription Client Express
            </h2>
            <p className="text-[9px] sm:text-[11px] text-slate-400 uppercase tracking-widest flex items-center justify-center gap-1">
              <Sparkles size={11} className="text-amber-400" /> Accès instantané en moins de 30 secondes
            </p>
          </div>

          {/* Formulaire avec Grid adaptatif selon la taille */}
          <form onSubmit={handleSubmit(onSubmit)} className={modalSize === 'compact' ? 'space-y-2' : 'space-y-3'}>
            
            {/* Ligne 1 : Nom & Email (sur 2 colonnes en mode Agrandir) */}
            <div className={modalSize === 'expanded' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3.5' : 'space-y-2'}>
              <div>
                <label className="block text-[9.5px] sm:text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-1">
                  Nom Complet
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 text-slate-400" size={14} />
                  <input
                    type="text"
                    placeholder="Jean Dupont"
                    {...register('name', { required: "Le nom est requis" })}
                    className={`w-full pl-9 pr-4 rounded-xl border border-white/10 bg-black/30 text-xs sm:text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white ${
                      modalSize === 'compact' ? 'py-1.5 text-xs' : 'py-2.5 text-xs sm:text-sm'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9.5px] sm:text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-1">
                  Adresse E-mail
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 text-slate-400" size={14} />
                  <input
                    type="email"
                    placeholder="contact@novakorax.com"
                    {...register('email', { required: "L'e-mail est requis" })}
                    className={`w-full pl-9 pr-4 rounded-xl border border-white/10 bg-black/30 text-xs sm:text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white ${
                      modalSize === 'compact' ? 'py-1.5 text-xs' : 'py-2.5 text-xs sm:text-sm'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Ligne 2 : Mots de passe (sur 2 colonnes en mode Agrandir) */}
            <div className={modalSize === 'expanded' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3.5' : 'space-y-2'}>
              <div>
                <label className="block text-[9.5px] sm:text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-1">
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 text-slate-400" size={14} />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    {...register('password', { required: "Le mot de passe est requis" })}
                    className={`w-full pl-9 pr-10 rounded-xl border border-white/10 bg-black/30 text-xs sm:text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white ${
                      modalSize === 'compact' ? 'py-1.5 text-xs' : 'py-2.5 text-xs sm:text-sm'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1.5 p-1 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer min-h-[26px] min-w-[26px] flex items-center justify-center"
                    title={showPassword ? "Masquer" : "Afficher"}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {errors.password && <span className="text-[10px] text-red-400 mt-0.5 block">{errors.password.message}</span>}
              </div>

              <div>
                <label className="block text-[9.5px] sm:text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-1">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 text-slate-400" size={14} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    {...register('confirmPassword', { required: "La confirmation est requise" })}
                    className={`w-full pl-9 pr-10 rounded-xl border border-white/10 bg-black/30 text-xs sm:text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white ${
                      modalSize === 'compact' ? 'py-1.5 text-xs' : 'py-2.5 text-xs sm:text-sm'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2.5 top-1.5 p-1 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer min-h-[26px] min-w-[26px] flex items-center justify-center"
                    title={showConfirmPassword ? "Masquer" : "Afficher"}
                  >
                    {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Indicateurs de force du mot de passe en direct (Compact & Transparent) */}
            {passwordValue.length > 0 && (
              <div className="p-2 sm:p-2.5 rounded-xl bg-black/40 border border-white/5 animate-fadeIn">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  <div className={`flex items-center gap-1 text-[8px] sm:text-[8.5px] font-mono ${hasMinLength ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${hasMinLength ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    10+ car.
                  </div>
                  <div className={`flex items-center gap-1 text-[8px] sm:text-[8.5px] font-mono ${hasUpperAndLower ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${hasUpperAndLower ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    Maj & Min
                  </div>
                  <div className={`flex items-center gap-1 text-[8px] sm:text-[8.5px] font-mono ${hasDigit ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${hasDigit ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    1+ chiffre
                  </div>
                  <div className={`flex items-center gap-1 text-[8px] sm:text-[8.5px] font-mono ${hasSpecial ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${hasSpecial ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    Spécial
                  </div>
                </div>
              </div>
            )}

            {/* Checkbox Consentement Juridique */}
            <div className={`rounded-xl bg-black/40 border border-white/5 flex items-start gap-2.5 ${
              modalSize === 'compact' ? 'p-2' : 'p-2.5'
            }`}>
              <div className="pt-0.5">
                <input
                  type="checkbox"
                  id="legal-consent"
                  {...register('legalConsent', { required: true })}
                  className="w-3.5 h-3.5 rounded border-white/20 bg-black/50 accent-[#00E5FF] cursor-pointer"
                />
              </div>
              <label htmlFor="legal-consent" className="text-[9px] sm:text-[9.5px] text-slate-300 leading-relaxed cursor-pointer select-none">
                En m'inscrivant, j'accepte les <a href="/terms" target="_blank" className="text-[#00E5FF] hover:underline">CGV</a> et la <a href="/privacy" target="_blank" className="text-[#00E5FF] hover:underline">Politique de Confidentialité</a>.
              </label>
            </div>

            {/* Bouton de Soumission */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={loading || !isPasswordValid}
                className={`w-full rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black uppercase tracking-wider hover:opacity-95 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer flex items-center justify-center gap-2 ${
                  modalSize === 'compact' ? 'py-2 text-[10.5px]' : 'py-2.5 sm:py-3 text-xs'
                }`}
              >
                <Zap size={14} />
                <span>{loading ? "Création en cours..." : "Rejoindre l'Empire Streetwear"}</span>
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
