'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Lock, ShieldAlert, KeyRound } from 'lucide-react';
import { triggerHapticSuccess, triggerHapticWarning, triggerHapticClick } from '@/utils/haptic';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

interface ManualDeliveryPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderNumber: string;
  onSuccess: () => void;
}

export default function ManualDeliveryPinModal({
  isOpen,
  onClose,
  orderNumber,
  onSuccess
}: ManualDeliveryPinModalProps) {
  const [pin, setPin] = useState<string[]>(['', '', '', '', '', '']);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(3);
  const [isBlocked, setIsBlocked] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isOpen) {
      setPin(['', '', '', '', '', '']);
      setAttemptsLeft(3);
      setIsBlocked(false);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (value: string, index: number) => {
    if (isBlocked) return;
    
    // Garder uniquement les chiffres
    const cleanValue = value.replace(/[^0-9]/g, '');
    if (!cleanValue) return;

    const newPin = [...pin];
    newPin[index] = cleanValue.substring(cleanValue.length - 1);
    setPin(newPin);

    // Auto-focus vers le champ suivant
    if (index < 5 && cleanValue) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (isBlocked) return;

    if (e.key === 'Backspace') {
      triggerHapticClick();
      const newPin = [...pin];
      
      if (pin[index] !== '') {
        newPin[index] = '';
        setPin(newPin);
      } else if (index > 0) {
        newPin[index - 1] = '';
        setPin(newPin);
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (isBlocked) return;

    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    if (pastedData.length === 6) {
      triggerHapticClick();
      const newPin = pastedData.split('');
      setPin(newPin);
      inputRefs.current[5]?.focus();
    }
  };

  const verifyPin = async () => {
    const fullPin = pin.join('');
    if (fullPin.length !== 6) {
      toast.error("Veuillez saisir un code PIN complet à 6 chiffres.");
      return;
    }

    setLoading(true);
    try {
      // 1. Rechercher le code PIN dans Supabase
      const { data, error } = await supabase
        .from('deliveries')
        .select('delivery_secret_pin')
        .eq('order_number', orderNumber)
        .maybeSingle();

      // En mode de secours/démo ou si la colonne n'est pas encore migrée
      // Le code de secours par défaut de la commande CMD-9081 est '849201' (comme spécifié)
      let expectedPin = '849201';
      if (orderNumber === 'CMD-9082') {
        expectedPin = '334411';
      }
      
      if (data && data.delivery_secret_pin) {
        expectedPin = data.delivery_secret_pin;
      }

      if (fullPin === expectedPin) {
        triggerHapticSuccess();
        toast.success("🔐 Code secret validé avec succès !");
        onSuccess();
        onClose();
      } else {
        triggerHapticWarning();
        const nextAttempts = attemptsLeft - 1;
        setAttemptsLeft(nextAttempts);
        
        if (nextAttempts <= 0) {
          setIsBlocked(true);
          toast.error("🚨 Compte bloqué temporairement : 3 tentatives erronées consécutives.");
        } else {
          toast.error(`Code incorrect. Il vous reste ${nextAttempts} tentative(s).`);
          // Réinitialiser et remettre le focus au début
          setPin(['', '', '', '', '', '']);
          inputRefs.current[0]?.focus();
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur de communication avec la base de données.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-sm rounded-3xl bg-[#0A1F44] border border-amber-500/40 shadow-[0_0_40px_rgba(245,158,11,0.25)] overflow-hidden flex flex-col text-slate-100 animate-scaleUp">
        
        {/* En-tête */}
        <div className="p-4 border-b border-white/10 bg-black/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock size={16} className="text-amber-400" />
            <h4 className="text-xs font-black uppercase text-white tracking-wider">Validation par Code PIN</h4>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Corps */}
        <div className="p-6 space-y-6 text-center">
          <div className="space-y-1">
            <p className="text-xs text-slate-300">Saisissez le code de validation à 6 chiffres fourni par le client pour la commande</p>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono text-[10px] font-bold border border-cyan-500/20">
              {orderNumber}
            </span>
          </div>

          {/* Inputs OTP */}
          <div className="flex justify-center gap-2">
            {pin.map((digit, index) => (
              <input
                key={index}
                type="text"
                pattern="[0-9]*"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                disabled={isBlocked || loading}
                ref={(el) => { inputRefs.current[index] = el; }}
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={index === 0 ? handlePaste : undefined}
                className="w-10 h-12 bg-black/40 border border-white/10 rounded-xl text-center text-lg font-bold text-white focus:outline-none focus:border-amber-400 disabled:opacity-50 disabled:cursor-not-allowed font-mono transition-all"
              />
            ))}
          </div>

          {/* Statut Tentatives / Blocage */}
          {isBlocked ? (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-2 justify-center text-[10px] font-bold uppercase tracking-wide">
              <ShieldAlert size={14} /> Scanner bloqué pour cette course
            </div>
          ) : (
            <div className="text-[10px] text-slate-400 font-mono flex items-center justify-center gap-1.5">
              <KeyRound size={12} className="text-amber-400" />
              <span>{attemptsLeft} tentative{attemptsLeft > 1 ? 's' : ''} restante{attemptsLeft > 1 ? 's' : ''}</span>
            </div>
          )}

          {/* Boutons d'action */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={verifyPin}
              disabled={isBlocked || loading || pin.some(d => d === '')}
              className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all ${
                !isBlocked && !loading && !pin.some(d => d === '')
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {loading ? 'Vérification...' : 'Valider le Code PIN'}
            </button>
            
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-xs font-bold transition-all cursor-pointer"
            >
              Retour au Scanner
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
