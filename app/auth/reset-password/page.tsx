'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Lock, CheckCircle2, ShieldCheck, KeyRound, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSessionValid, setIsSessionValid] = useState(true);

  useEffect(() => {
    // Écoute de l'événement PASSWORD_RECOVERY Supabase ou vérification de la session active
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        // Supabase passe automatiquement les tokens de récupération dans l'URL (#access_token=...)
        supabase.auth.onAuthStateChange((event) => {
          if (event === 'PASSWORD_RECOVERY') {
            setIsSessionValid(true);
            toast.info("🔑 Session de récupération détectée. Saisissez votre nouveau mot de passe.");
          }
        });
      }
    };
    checkSession();
  }, []);

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Le mot de passe doit comporter au moins 8 caractères.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      // 1. Mise à jour du mot de passe via Supabase auth.updateUser
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        toast.error(`Erreur de réinitialisation : ${error.message}`);
        setLoading(false);
        return;
      }

      // 2. Feedback tactile & Toast de confirmation
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate([100, 50, 100]); } catch (_) {}
      }

      toast.success("🎉 Votre mot de passe a été mis à jour avec succès ! Connexion au Dashboard...");

      // 3. Redirection automatique vers le Dashboard
      setTimeout(() => {
        router.push('/');
      }, 1500);
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A1F44] text-white flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full p-6 md:p-8 rounded-3xl border border-[#00E5FF]/30 bg-[#0E244E]/90 backdrop-blur-2xl shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black flex items-center justify-center mx-auto shadow-lg">
            <KeyRound size={28} />
          </div>
          <h1 className="text-xl font-black uppercase tracking-wider bg-gradient-to-r from-[#00E5FF] via-white to-[#FF7A00] bg-clip-text text-transparent">
            Nouveau Mot de Passe
          </h1>
          <p className="text-xs text-slate-400">Sécurisez l&apos;accès à votre compte Novakorax</p>
        </div>

        <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase">Nouveau mot de passe (min 8 caractères) *</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase">Confirmer le mot de passe *</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? "Enregistrement..." : "Mettre à Jour mon Mot de Passe →"}
          </button>
        </form>

        <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-[10px] text-cyan-300 font-mono flex items-center gap-2">
          <ShieldCheck size={16} className="text-[#00E5FF]" />
          <span>Le mot de passe sera immédiatement chiffré en base (bcrypt SHA-256).</span>
        </div>
      </div>
    </div>
  );
}
