'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { X, User, Mail, Lock, CheckCircle } from 'lucide-react';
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
};

export default function RegisterClientModal({ isOpen, onClose, onSuccess }: RegisterClientModalProps) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>();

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
                type="password"
                placeholder="••••••••••••"
                {...register('password', { required: "Le mot de passe est requis" })}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
              />
            </div>
            {errors.password && <span className="text-[10px] text-red-400 mt-1 block">{errors.password.message}</span>}
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
              <input
                type="password"
                placeholder="••••••••••••"
                {...register('confirmPassword', { required: "La confirmation est requise" })}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-4 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Création en cours..." : "Rejoindre l'Empire Streetwear"}
          </button>

        </form>
      </div>
    </div>
  );
}
