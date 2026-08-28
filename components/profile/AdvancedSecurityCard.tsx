'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Lock, ShieldCheck, KeyRound, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type AdvancedSecurityCardProps = {
  isDarkMode?: boolean;
};

export default function AdvancedSecurityCard({ isDarkMode = true }: AdvancedSecurityCardProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("Veuillez renseigner votre nouveau mot de passe et sa confirmation.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Le nouveau mot de passe doit comporter au moins 8 caractères.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      // Direct call to Supabase auth.updateUser
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        toast.error(`Erreur de modification : ${error.message}`);
        setLoading(false);
        return;
      }

      // Haptic feedback
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate([100, 50, 100]); } catch (_) {}
      }

      toast.success("🔐 Mot de passe mis à jour avec succès !");
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
          <KeyRound size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase tracking-wider">Modification du Mot de Passe</h3>
          <p className="text-xs text-slate-400">Mettre à jour le mot de passe de votre compte en session active</p>
        </div>
      </div>

      <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-lg">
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
          <label className="text-xs font-bold text-slate-300 uppercase">Confirmer le nouveau mot de passe *</label>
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
          {loading ? "Mise à jour..." : "Mettre à jour le mot de passe →"}
        </button>
      </form>
    </div>
  );
}
