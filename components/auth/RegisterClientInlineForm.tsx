'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { User, Mail, Lock, Eye, EyeOff, Zap, Store, Shield, Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { signupSchema } from '@/lib/validations/authValidation';
import { setSessionCookies } from '@/app/actions/authActions';
import { triggerHapticClick } from '@/utils/haptic';

interface RegisterClientInlineFormProps {
  isDarkMode?: boolean;
  onSuccess: () => void;
  onSelectVendor: () => void;
  onSelectCourier: () => void;
}

type FormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  legalConsent: boolean;
};

export default function RegisterClientInlineForm({
  isDarkMode = true,
  onSuccess,
  onSelectVendor,
  onSelectCourier,
}: RegisterClientInlineFormProps) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>();

  const passwordValue = watch('password') || '';

  // Règles de sécurité mot de passe
  const hasMinLength = passwordValue.length >= 10;
  const hasUpperAndLower = /[A-Z]/.test(passwordValue) && /[a-z]/.test(passwordValue);
  const hasDigit = /[0-9]/.test(passwordValue);
  const hasSpecial = /[^A-Za-z0-9]/.test(passwordValue);
  const isPasswordValid = hasMinLength && hasUpperAndLower && hasDigit && hasSpecial;

  const onSubmit = async (data: FormData) => {
    triggerHapticClick();
    setLoading(true);
    try {
      // 1. Validation avec Zod
      const parsed = signupSchema.safeParse(data);
      if (!parsed.success) {
        const errorMsg = parsed.error.errors[0]?.message || 'Données invalides';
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
          },
        },
      });

      if (authError) {
        if (authError.message.toLowerCase().includes('already registered') || authError.message.toLowerCase().includes('already exists')) {
          toast.info("💡 Un compte existe déjà avec cet e-mail. Veuillez vous connecter.");
        } else if (authError.message.toLowerCase().includes('rate limit')) {
          toast.error("⏱️ Limite de requêtes atteinte. Veuillez patienter une minute.");
        } else {
          toast.error(`❌ Erreur d'inscription: ${authError.message}`);
        }
        setLoading(false);
        return;
      }

      // Cas spécifique Supabase : identities vide = utilisateur déjà existant
      if (authData.user && Array.isArray(authData.user.identities) && authData.user.identities.length === 0) {
        toast.info("💡 Un compte est déjà associé à cet e-mail. Redirection vers la connexion...");
        reset();
        onSuccess();
        return;
      }

      localStorage.setItem('novakorax_last_used_email', data.email);
      localStorage.setItem('novakorax_user_session', JSON.stringify({ email: data.email, role: 'client' }));

      if (authData.session) {
        sessionStorage.setItem('novakorax_session_unlocked', 'true');
        await setSessionCookies(
          authData.session.access_token,
          authData.session.refresh_token,
          data.email
        );

        // Tracabilité RGPD
        try {
          await supabase.from('user_legal_consents').insert({
            user_id: authData.user?.id,
            accepted_terms_version: 'v1.0',
            accepted_privacy_version: 'v1.0',
            user_agent: navigator.userAgent,
          });
        } catch (err) {}
        
        toast.success('✨ Compte créé et session sécurisée activée !');
      } else {
        toast.success('✨ Compte créé avec succès ! Vous pouvez maintenant vous connecter.');
      }

      reset();
      onSuccess();
    } catch (error: any) {
      console.error("Erreur lors de l'inscription :", error);
      toast.error(error.message || '❌ Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-4 animate-fadeIn">
      
      {/* En-tête de section compact & élégant */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#00E5FF] shadow-[0_0_8px_#00E5FF] animate-pulse" />
          <h3 className="text-xs font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]">
            Inscription Client Express
          </h3>
        </div>
        <span className="text-[9px] font-mono text-cyan-300/80 uppercase tracking-widest bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
          &lt; 30 secondes
        </span>
      </div>

      {/* Conteneur de Formulaire (même padding, même bordure que le formulaire de connexion) */}
      <div className={`p-4 sm:p-5 rounded-2xl border ${
        isDarkMode ? 'bg-black/20 border-white/5' : 'bg-slate-50/50 border-slate-100'
      }`}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          
          {/* Nom Complet */}
          <div>
            <label className={`block text-[11px] uppercase tracking-wider font-semibold mb-1.5 ${
              isDarkMode ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Nom Complet
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 text-slate-400" size={15} />
              <input
                type="text"
                required
                placeholder="Theresa Youlou"
                {...register('name', { required: 'Le nom est requis' })}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                  isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
              />
            </div>
          </div>

          {/* Adresse E-mail */}
          <div>
            <label className={`block text-[11px] uppercase tracking-wider font-semibold mb-1.5 ${
              isDarkMode ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Adresse E-mail
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 text-slate-400" size={15} />
              <input
                type="email"
                required
                placeholder="contact@novakorax.com"
                {...register('email', { required: "L'e-mail est requis" })}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                  isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div>
            <label className={`block text-[11px] uppercase tracking-wider font-semibold mb-1.5 ${
              isDarkMode ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 text-slate-400" size={15} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••••••"
                {...register('password', { required: 'Le mot de passe est requis' })}
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                  isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white transition-colors cursor-pointer p-0.5"
                title={showPassword ? 'Masquer' : 'Afficher'}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {errors.password && <span className="text-[10px] text-red-400 mt-1 block">{errors.password.message}</span>}
          </div>

          {/* Confirmer le mot de passe */}
          <div>
            <label className={`block text-[11px] uppercase tracking-wider font-semibold mb-1.5 ${
              isDarkMode ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 text-slate-400" size={15} />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                placeholder="••••••••••••"
                {...register('confirmPassword', { required: 'La confirmation est requise' })}
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                  isDarkMode ? 'bg-black/30 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white transition-colors cursor-pointer p-0.5"
                title={showConfirmPassword ? 'Masquer' : 'Afficher'}
              >
                {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Jauge de conformité de sécurité (compacte) */}
          {passwordValue.length > 0 && (
            <div className="p-2 rounded-xl bg-black/40 border border-white/5 grid grid-cols-4 gap-1 text-center">
              <span className={`text-[8px] font-mono ${hasMinLength ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>10+ car.</span>
              <span className={`text-[8px] font-mono ${hasUpperAndLower ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>Maj/Min</span>
              <span className={`text-[8px] font-mono ${hasDigit ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>Chiffre</span>
              <span className={`text-[8px] font-mono ${hasSpecial ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>Spécial</span>
            </div>
          )}

          {/* Consentement CGV */}
          <div className="flex items-start gap-2 pt-1">
            <input
              type="checkbox"
              id="inline-legal-consent"
              required
              {...register('legalConsent', { required: true })}
              className="mt-0.5 w-3.5 h-3.5 rounded border-white/20 bg-black/50 accent-[#00E5FF] cursor-pointer"
            />
            <label htmlFor="inline-legal-consent" className="text-[10px] text-slate-400 leading-tight cursor-pointer select-none">
              J&apos;accepte les <a href="/terms" target="_blank" className="text-[#00E5FF] hover:underline">CGV</a> et la <a href="/privacy" target="_blank" className="text-[#00E5FF] hover:underline">Politique de Confidentialité</a>.
            </label>
          </div>

          {/* Bouton de Soumission Principal (Exactement identique au bouton de connexion) */}
          <button
            type="submit"
            disabled={loading || !isPasswordValid}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-sm tracking-wide uppercase hover:opacity-95 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex justify-center items-center gap-2"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
            <span>{loading ? 'Création en cours...' : "Rejoindre l'Empire Streetwear"}</span>
          </button>
        </form>
      </div>

      {/* Rôles Alternatifs (Marchand & Coursier) - Boutons discrets et propres */}
      <div className="pt-1 space-y-2">
        <div className="relative flex items-center justify-center">
          <div className="border-t border-white/10 w-full" />
          <span className="bg-[#0E244E] px-2.5 text-[9px] uppercase font-mono text-slate-400">Autres profils</span>
          <div className="border-t border-white/10 w-full" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSelectVendor}
            className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-orange-500/30 hover:border-orange-500/60 text-orange-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer group"
          >
            <Store size={14} className="text-[#FF7A00] group-hover:scale-110 transition-transform" />
            <span>Marchand Pro</span>
          </button>

          <button
            type="button"
            onClick={onSelectCourier}
            className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-slate-500/30 hover:border-slate-400/60 text-slate-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer group"
          >
            <Shield size={14} className="text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Flotte Coursier</span>
          </button>
        </div>
      </div>

    </div>
  );
}
