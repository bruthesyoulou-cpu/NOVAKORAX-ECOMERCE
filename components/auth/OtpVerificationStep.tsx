'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Timer, CheckCircle2, ShieldAlert, ArrowLeft, RefreshCw, KeyRound } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { checkSmsRateLimit, recordSmsRequest, recordFailedOtpAttempt, resetFailedOtpAttempts } from '@/lib/security/smsRateLimiter';

type OtpVerificationStepProps = {
  phoneNumber: string; // ex: +221771234567
  onSuccess: (user: any) => void;
  onBack: () => void;
  isDarkMode?: boolean;
};

export default function OtpVerificationStep({
  phoneNumber,
  onSuccess,
  onBack,
  isDarkMode = true
}: OtpVerificationStepProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60); // 60 secondes de décompte de sécurité
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Minuteur de 60s pour autoriser le renvoi
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Focus sur la première case lors de l'affichage
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);

    // Focus automatique case suivante
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-soumission si les 6 chiffres sont remplis
    if (newDigits.every((d) => d !== '') && newDigits.join('').length === 6) {
      handleVerifyOtpSubmit(newDigits.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData) {
      const newDigits = pastedData.split('').concat(Array(6).fill('')).slice(0, 6);
      setDigits(newDigits);
      if (pastedData.length === 6) {
        handleVerifyOtpSubmit(pastedData);
      }
    }
  };

  const handleVerifyOtpSubmit = async (codeStr?: string) => {
    const fullCode = codeStr || digits.join('');
    if (fullCode.length !== 6) {
      toast.error("Veuillez saisir les 6 chiffres du code OTP.");
      return;
    }

    setLoading(true);
    try {
      // 1. Appel Supabase Auth verifyOtp
      const { data, error } = await supabase.auth.verifyOtp({
        phone: phoneNumber,
        token: fullCode,
        type: 'sms'
      });

      if (error) {
        // Enregistrer l'échec pour le verrouillage anti-fraude
        await recordFailedOtpAttempt(phoneNumber);
        toast.error(`Code OTP invalide : ${error.message}`);
        setDigits(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
        setLoading(false);
        return;
      }

      // 2. Succès : Réinitialiser les compteurs d'échec
      resetFailedOtpAttempts(phoneNumber);
      toast.success("🔓 Authentification SMS validée avec succès !");

      if (data.session) {
        localStorage.setItem('novakorax_user_session', JSON.stringify({ email: data.session.user.email || phoneNumber, role: 'user' }));
      }

      onSuccess(data.user);
    } catch (err: any) {
      await recordFailedOtpAttempt(phoneNumber);
      toast.error(`Erreur de validation : ${err.message}`);
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    const rateCheck = checkSmsRateLimit(phoneNumber);
    if (!rateCheck.allowed) {
      toast.error(rateCheck.reason);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: phoneNumber
      });

      if (error) {
        toast.error(`Erreur d'envoi SMS : ${error.message}`);
        setLoading(false);
        return;
      }

      recordSmsRequest(phoneNumber);
      setResendTimer(60);
      toast.success("✨ Nouveau code OTP envoyé par SMS !");
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-6 animate-fadeIn text-center">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft size={14} /> Retour au numéro
        </button>
        <span className="text-xs font-mono text-[#00E5FF] font-bold">{phoneNumber}</span>
      </div>

      <div className="space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/40 flex items-center justify-center mx-auto shadow-md">
          <KeyRound size={24} />
        </div>
        <h3 className="text-base font-black uppercase tracking-wider text-white">Saisie du Code OTP</h3>
        <p className="text-xs text-slate-400">Entrez le code à 6 chiffres transmis par SMS</p>
      </div>

      {/* 6 Cases Individuelles pour le Code OTP */}
      <div className="flex justify-center gap-2 md:gap-3 py-2">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => { inputRefs.current[idx] = el; }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            className={`w-11 h-13 md:w-12 md:h-14 rounded-2xl border text-center text-xl font-black font-mono transition-all outline-none ${
              digit 
                ? 'bg-[#00E5FF]/10 border-[#00E5FF] text-white shadow-[0_0_12px_rgba(0,229,255,0.4)]' 
                : 'bg-black/50 border-white/15 text-slate-300 focus:border-[#00E5FF]'
            }`}
          />
        ))}
      </div>

      {/* Compte à Rebours 60s de Sécurité */}
      <div className="flex items-center justify-between p-3 rounded-2xl bg-black/40 border border-white/10 text-xs font-mono">
        <span className="text-slate-400 flex items-center gap-1.5">
          <Timer size={14} className="text-[#FF7A00] animate-pulse" />
          Renvoyer le code dans : <strong className="text-white">{formatTimer(resendTimer)}</strong>
        </span>

        <button
          type="button"
          disabled={resendTimer > 0 || loading}
          onClick={handleResendOtp}
          className={`text-xs font-bold uppercase transition-all cursor-pointer ${
            resendTimer > 0
              ? 'text-slate-600 cursor-not-allowed'
              : 'text-[#00E5FF] hover:underline'
          }`}
        >
          Renvoyer le code
        </button>
      </div>

      <button
        type="button"
        disabled={loading || digits.join('').length !== 6}
        onClick={() => handleVerifyOtpSubmit()}
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-50"
      >
        {loading ? "Vérification..." : "Valider l'Authentification OTP →"}
      </button>
    </div>
  );
}
