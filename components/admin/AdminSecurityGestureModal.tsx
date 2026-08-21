'use client';

import { useState, useRef } from 'react';
import { X, ShieldAlert, ShieldCheck, KeyRound, Loader2, Fingerprint } from 'lucide-react';
import { toast } from 'sonner';
import { changeAdminPassword } from '@/app/actions/adminAuth';

type AdminSecurityGestureModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
};

export default function AdminSecurityGestureModal({
  isOpen,
  onClose,
  isDarkMode = true
}: AdminSecurityGestureModalProps) {
  const [clickCount, setClickCount] = useState<number>(0);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Form states
  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [totpCode, setTotpCode] = useState<string>('');

  const lastClickTimeRef = useRef<number>(0);

  if (!isOpen) return null;

  // Détection du Geste de Sécurité "Triple-Clic"
  const handleAvatarClick = () => {
    const now = Date.now();
    const timeDiff = now - lastClickTimeRef.current;
    lastClickTimeRef.current = now;

    if (timeDiff < 600) {
      const nextCount = clickCount + 1;
      setClickCount(nextCount);

      if (nextCount === 3) {
        setIsUnlocked(true);
        toast.success("🔐 Accès déverrouillé ! Formulaire de renouvellement actif.");
        setClickCount(0);
      }
    } else {
      setClickCount(1); // Reset to 1 click if interval is too long
    }
  };

  const handleReset = () => {
    setIsUnlocked(false);
    setClickCount(0);
    setOldPassword('');
    setNewPassword('');
    setTotpCode('');
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !totpCode) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }

    setLoading(true);
    try {
      const res = await changeAdminPassword(oldPassword, newPassword, totpCode);
      if (res.success) {
        toast.success(res.message);
        handleClose();
      } else {
        toast.error(res.message || "Erreur de validation.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Overlay */}
      <div 
        onClick={handleClose}
        className="absolute inset-0 bg-black/85 backdrop-blur-md"
      />

      {/* Modal Card */}
      <div className={`relative w-full max-w-md rounded-3xl border p-6 z-10 space-y-6 animate-scaleIn shadow-2xl ${
        isDarkMode 
          ? 'bg-[#0A1F44]/95 border-[#00E5FF]/30 text-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xl'
      }`}>
        {/* Fermer */}
        <button 
          onClick={handleClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer transition-colors"
        >
          <X size={16} />
        </button>

        {/* En-tête */}
        <div className="text-center space-y-1.5">
          <h3 className="text-base font-black uppercase tracking-wider flex items-center justify-center gap-2">
            <Fingerprint className="text-[#00E5FF]" size={20} />
            Sécurité Administrateur
          </h3>
          <p className="text-xxs text-slate-400">
            Modification hautement sécurisée du mot de passe maître de la plateforme.
          </p>
        </div>

        {/* Etape 1: Locked & Clics */}
        {!isUnlocked ? (
          <div className="flex flex-col items-center justify-center py-6 space-y-4">
            <button
              onClick={handleAvatarClick}
              className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all transform hover:scale-105 active:scale-95 cursor-pointer shadow-lg ${
                clickCount > 0 
                  ? 'border-[#FF7A00] bg-[#FF7A00]/10 animate-pulse' 
                  : 'border-[#00E5FF]/40 bg-[#00E5FF]/5 hover:border-[#00E5FF]'
              }`}
            >
              <ShieldAlert size={36} className={clickCount > 0 ? 'text-[#FF7A00]' : 'text-[#00E5FF]'} />
            </button>

            <div className="text-center space-y-2">
              <span className="text-xxs font-mono uppercase tracking-widest text-[#00E5FF] block">
                {clickCount === 0 ? "Avatar Sécurisé" : `Clics détectés : ${clickCount} / 3`}
              </span>
              <p className="text-xxs text-slate-400 max-w-xs leading-relaxed">
                Effectuez un <b>triple-clic rapide</b> (moins de 600ms) sur l&apos;avatar de sécurité ci-dessus pour déverrouiller le formulaire.
              </p>
            </div>
          </div>
        ) : (
          /* Etape 2: Formulaire déverrouillé */
          <form onSubmit={handleSubmit} className="space-y-4 animate-fadeIn">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xxs text-emerald-400 flex items-center gap-2">
              <ShieldCheck size={16} className="shrink-0" />
              <span>Geste validé. Formulaire débloqué.</span>
            </div>

            <div className="space-y-3 text-left">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Mot de passe actuel</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Saisir le mot de passe maître actuel"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Nouveau mot de passe maître</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 caractères complexes"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Validation Double Authentification (2FA TOTP)</label>
                <input
                  type="text"
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="Code OTP à 6 chiffres"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white text-center font-mono tracking-widest placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Verrouiller
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-purple-600 hover:from-[#00E5FF]/90 hover:to-purple-600/90 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#00E5FF]/20"
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <KeyRound size={14} />
                )}
                Sauvegarder
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
