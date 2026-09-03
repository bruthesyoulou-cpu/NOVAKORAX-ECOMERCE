'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { X, User, Mail, Lock, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { signupSchema } from '@/lib/validations/authValidation';
import { setSessionCookies } from '@/app/actions/authActions';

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

export default function RegisterClientModal({ isOpen, onClose, onSuccess }: RegisterClientModalProps) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>();

  const passwordValue = watch('password') || '';
  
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0A1F44]/90 text-white shadow-2xl shadow-cyan-500/20">
        
        {/* Fermeture */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Titre */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex p-3 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[#00E5FF] mb-2 animate-pulse">
            <CheckCircle size={28} />
          </div>
          <h2 className="text-2xl font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]">
            Inscription Client Express
          </h2>
          <p className="text-xs text-slate-400 uppercase tracking-widest">
            Accès instantané en moins de 30 secondes
          </p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
              Nom Complet
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Jean Dupont"
                {...register('name', { required: "Le nom est requis" })}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
              Adresse E-mail
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
              <input
                type="email"
                placeholder="contact@novakorax.com"
                {...register('email', { required: "L'e-mail est requis" })}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                {...register('password', { required: "Le mot de passe est requis" })}
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 p-1 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="text-[10px] text-red-400 mt-1 block">{errors.password.message}</span>}

            {/* Indicateurs de force du mot de passe en direct */}
            {passwordValue.length > 0 && (
              <div className="mt-2 space-y-1.5 p-3 rounded-xl bg-black/40 border border-white/5 animate-fadeIn">
                <p className="text-[9px] uppercase font-mono font-bold text-slate-400">Politique de sécurité :</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  <div className={`flex items-center gap-1.5 text-[9px] font-mono transition-colors ${hasMinLength ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full transition-colors ${hasMinLength ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    10+ caractères
                  </div>
                  <div className={`flex items-center gap-1.5 text-[9px] font-mono transition-colors ${hasUpperAndLower ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full transition-colors ${hasUpperAndLower ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    Maj & Min (a/A)
                  </div>
                  <div className={`flex items-center gap-1.5 text-[9px] font-mono transition-colors ${hasDigit ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full transition-colors ${hasDigit ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    Au moins un chiffre
                  </div>
                  <div className={`flex items-center gap-1.5 text-[9px] font-mono transition-colors ${hasSpecial ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full transition-colors ${hasSpecial ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    Caractère spécial
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••••••"
                {...register('confirmPassword', { required: "La confirmation est requise" })}
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-2.5 p-1 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                title={showConfirmPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* CHECKBOX CONSENTEMENT JURIDIQUE */}
          <div className="mt-4 p-4 rounded-xl bg-black/40 border border-white/5 flex items-start gap-3">
            <div className="pt-0.5">
              <input
                type="checkbox"
                id="legal-consent"
                {...register('legalConsent', { required: true })}
                className="w-4 h-4 rounded border-white/20 bg-black/50 accent-[#00E5FF] cursor-pointer"
              />
            </div>
            <label htmlFor="legal-consent" className="text-[10px] text-slate-300 leading-relaxed cursor-pointer select-none">
              En m'inscrivant, j'accepte sans réserve les <a href="/terms" target="_blank" className="text-[#00E5FF] hover:underline">Conditions Générales de Vente (CGV)</a> et la <a href="/privacy" target="_blank" className="text-[#00E5FF] hover:underline">Politique de Confidentialité</a>. J'accepte que mes données soient traitées conformément aux normes de la CDP.
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || !isPasswordValid}
            className="w-full py-3.5 mt-4 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
          >
            {loading ? "Création en cours..." : "Rejoindre l'Empire Streetwear"}
          </button>

        </form>
      </div>
    </div>
  );
}
