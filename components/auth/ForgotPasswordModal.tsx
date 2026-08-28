'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Mail, KeyRound, ArrowRight, ShieldCheck, X } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type ForgotPasswordModalProps = {
  isOpen: boolean;
  onClose: () => void;
  initialEmail?: string;
  isDarkMode?: boolean;
};

export default function ForgotPasswordModal({
  isOpen,
  onClose,
  initialEmail = '',
  isDarkMode = true
}: ForgotPasswordModalProps) {
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);

  if (!isOpen) return null;

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Veuillez saisir votre adresse e-mail.");
      return;
    }

    setLoading(true);
    try {
      const redirectUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/auth/reset-password`
        : 'https://novakorax.com/auth/reset-password';

      // 1. Appel Supabase resetPasswordForEmail
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl
      });

      if (error) {
        console.warn("Reset password Supabase error:", error.message);
      }

      // 2. Sécurité Anti-Énumération : Message neutre systématique
      setSubmitted(true);
      toast.success("Si cette adresse correspond à un compte, un lien de réinitialisation sécurisé vous a été envoyé.");
    } catch (err: any) {
      // Toujours message neutre pour éviter l'énumération d'e-mails
      setSubmitted(true);
      toast.success("Si cette adresse correspond à un compte, un lien de réinitialisation sécurisé vous a été envoyé.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className={`p-6 md:p-8 rounded-3xl border max-w-md w-full space-y-6 relative shadow-2xl ${
        isDarkMode ? 'bg-[#0E244E] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-950'
      }`}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <KeyRound size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Récupération de Compte</h3>
            <p className="text-xs text-slate-400">Réinitialisation sécurisée par e-mail</p>
          </div>
        </div>

        {!submitted ? (
          <form onSubmit={handleResetRequest} className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed">
              Saisissez votre adresse e-mail pour recevoir un lien magique temporaire de réinitialisation de votre mot de passe.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase">Adresse E-mail *</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="contact@novakorax.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? "Envoi du lien..." : "Envoyer le Lien de Réinitialisation →"}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs space-y-2 font-mono">
              <ShieldCheck size={32} className="mx-auto text-emerald-400" />
              <p className="font-bold">Demande Traitée avec Succès</p>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Si cette adresse correspond à un compte Novakorax, un lien de réinitialisation sécurisé vous a été envoyé. Veuillez consulter votre boîte de réception.
              </p>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase transition-all cursor-pointer"
            >
              Fermer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
