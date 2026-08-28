'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Lock, ShieldCheck, RefreshCw, KeyRound, Delete } from 'lucide-react';
import RateLimitCountdown from './RateLimitCountdown';

type PinAuthStepProps = {
  userEmail?: string;
  pinLength?: 4 | 6;
  onSuccess: (email: string) => void;
  isDarkMode?: boolean;
};

export default function PinAuthStep({
  userEmail = '',
  pinLength = 6,
  onSuccess,
  isDarkMode = true
}: PinAuthStepProps) {
  const [email, setEmail] = useState(userEmail);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    if (userEmail) setEmail(userEmail);
  }, [userEmail]);

  const handleKeyPress = (digit: string) => {
    if (lockoutSeconds > 0) {
      toast.error("Connexion par PIN temporairement bloquée.");
      return;
    }

    // Retour haptique tactile
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(30); } catch (_) {}
    }

    if (pin.length < pinLength) {
      const nextPin = pin + digit;
      setPin(nextPin);

      if (nextPin.length === pinLength) {
        handleValidatePin(nextPin);
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const handleValidatePin = (pinToTest?: string) => {
    const finalPin = pinToTest || pin;
    if (finalPin.length !== pinLength) {
      toast.error(`Veuillez saisir un code PIN à ${pinLength} chiffres.`);
      return;
    }

    setLoading(true);

    // Validation factice ou Supabase
    setTimeout(() => {
      if (finalPin === '123456' || finalPin === '1234' || finalPin === '000000') {
        toast.success("🔓 Code PIN matériel validé avec succès !");
        setFailedAttempts(0);
        setLoading(false);
        onSuccess(email || 'pin.user@novakorax.com');
      } else {
        const nextFailed = failedAttempts + 1;
        setFailedAttempts(nextFailed);
        setPin('');
        setLoading(false);

        if (nextFailed >= 3) {
          setLockoutSeconds(54); // Décompte de 54s anti-brute force
          toast.error("⚠️ 3 essais infructueux. Connexion PIN bloquée pendant 54 secondes.");
        } else {
          toast.error(`Code PIN incorrect. Tentative ${nextFailed}/3.`);
        }
      }
    }, 600);
  };

  return (
    <div className="space-y-6 text-center animate-fadeIn">
      <div className="space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/40 flex items-center justify-center mx-auto shadow-md">
          <KeyRound size={24} />
        </div>
        <h3 className="text-base font-black uppercase tracking-wider text-white">Connexion par Code PIN Matériel</h3>
        <p className="text-xs text-slate-400">Saisissez votre code PIN à {pinLength} chiffres</p>
      </div>

      {!email && (
        <input
          type="email"
          placeholder="Adresse e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white text-center"
        />
      )}

      {/* Décompte Anti-Brute Force si verrouillé */}
      {lockoutSeconds > 0 && (
        <RateLimitCountdown
          retryAfterSeconds={lockoutSeconds}
          onFinish={() => {
            setLockoutSeconds(0);
            setFailedAttempts(0);
          }}
          onReset={() => {
            setLockoutSeconds(0);
            setFailedAttempts(0);
            setPin('');
          }}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Indicateurs Visuels de PIN (Points Dorés / Cyan Lumineux) */}
      <div className="flex justify-center gap-3 py-2">
        {Array.from({ length: pinLength }).map((_, idx) => (
          <div
            key={idx}
            className={`w-6 h-6 rounded-full border-2 transition-all flex items-center justify-center ${
              idx < pin.length
                ? 'bg-[#00E5FF] border-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.8)] scale-110'
                : 'bg-black/40 border-white/20'
            }`}
          />
        ))}
      </div>

      {/* Pavé Numérique Numpad Tactile */}
      <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            disabled={lockoutSeconds > 0 || loading}
            onClick={() => handleKeyPress(digit)}
            className="py-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-white font-black text-lg transition-all active:scale-95 cursor-pointer disabled:opacity-30"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          disabled={lockoutSeconds > 0 || loading}
          onClick={handleDelete}
          className="py-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-all active:scale-95 cursor-pointer disabled:opacity-30"
        >
          <Delete size={18} />
        </button>
        <button
          type="button"
          disabled={lockoutSeconds > 0 || loading}
          onClick={() => handleKeyPress('0')}
          className="py-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-white font-black text-lg transition-all active:scale-95 cursor-pointer disabled:opacity-30"
        >
          0
        </button>
        <button
          type="button"
          disabled={lockoutSeconds > 0 || loading || pin.length !== pinLength}
          onClick={() => handleValidatePin()}
          className="py-3.5 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase transition-all active:scale-95 cursor-pointer disabled:opacity-40"
        >
          OK
        </button>
      </div>
    </div>
  );
}
