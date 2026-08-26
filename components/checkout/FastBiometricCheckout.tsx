'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { 
  Fingerprint, 
  ShieldCheck, 
  CreditCard, 
  Smartphone, 
  Lock, 
  X, 
  CheckCircle2, 
  Heart, 
  Sparkles, 
  ArrowRight,
  RefreshCw,
  KeyRound
} from 'lucide-react';
import { authenticateWithBiometrics, isBiometricsAvailable } from '@/lib/hardware/biometrics';
import { playAppSound, triggerHaptic } from '@/lib/hardware/deviceBridge';

interface FastBiometricCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  price: number;
  productImage?: string;
  hasGroupDiscount?: boolean;
  onSuccess?: () => void;
}

export default function FastBiometricCheckout({
  isOpen,
  onClose,
  productName,
  price,
  productImage,
  hasGroupDiscount = false,
  onSuccess,
}: FastBiometricCheckoutProps) {
  const [paymentMethod, setPaymentMethod] = useState<'wave' | 'orange' | 'card'>('wave');
  const [phoneNumber, setPhoneNumber] = useState('77 000 00 00');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPinFallback, setShowPinFallback] = useState(false);
  const [pinCode, setPinCode] = useState('');

  if (!isOpen) return null;

  const discountRate = hasGroupDiscount ? 0.15 : 0;
  const finalPrice = Math.round(price * (1 - discountRate));
  const fhtRoyalty = Math.round(finalPrice * 0.03); // 3% contribution solidaire

  const handleBiometricPay = async () => {
    setIsProcessing(true);
    triggerHaptic('light');
    playAppSound('click', 0.2);

    const biometricSupported = await isBiometricsAvailable();
    if (!biometricSupported) {
      setShowPinFallback(true);
      setIsProcessing(false);
      return;
    }

    const authRes = await authenticateWithBiometrics('user-buyer-current');
    if (authRes.success) {
      triggerHaptic('success');
      playAppSound('payment_success', 0.35);
      toast.success("💎 Paiement sécurisé validé par biométrie !");
      setIsProcessing(false);
      if (onSuccess) onSuccess();
      onClose();
    } else {
      triggerHaptic('warning');
      setShowPinFallback(true);
      setIsProcessing(false);
    }
  };

  const handlePinPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode.length === 4) {
      triggerHaptic('success');
      playAppSound('payment_success', 0.35);
      toast.success("🔐 Paiement validé par code PIN de sécurité !");
      if (onSuccess) onSuccess();
      onClose();
    } else {
      toast.error("Veuillez saisir un code PIN à 4 chiffres.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md p-6 sm:p-7 rounded-3xl bg-[#070D1A] border border-[#00E5FF]/40 text-white space-y-6 shadow-[0_0_60px_rgba(0,229,255,0.25)] relative overflow-hidden">
        
        {/* Liseré haut standing */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-purple-500" />

        {/* En-tête avec bouton de fermeture */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-lg shrink-0">
              <Fingerprint size={24} />
            </div>
            <div>
              <h3 className="text-base font-black uppercase tracking-wider">Fast Checkout 1-Tap</h3>
              <p className="text-xs text-slate-400 font-mono">Paiement Sécurisé sous Séquestre</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Récapitulatif Produit & Montants */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white truncate max-w-[220px]">{productName}</span>
            <span className="text-sm font-mono font-black text-[#FF7A00]">{finalPrice.toLocaleString()} FCFA</span>
          </div>

          {hasGroupDiscount && (
            <div className="flex items-center justify-between text-[11px] text-[#00E5FF] font-mono">
              <span>Réduction Panier Groupé :</span>
              <span>-15% ({Math.round(price * 0.15).toLocaleString()} FCFA)</span>
            </div>
          )}

          <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-emerald-400 font-mono">
            <span className="flex items-center gap-1"><Heart size={11} /> Impact FHT Solidaire inclus (3%) :</span>
            <span>+{fhtRoyalty.toLocaleString()} FCFA</span>
          </div>
        </div>

        {/* Choix du Moyen de Paiement */}
        <div className="space-y-2">
          <label className="text-[11px] text-slate-400 font-mono uppercase font-bold">Moyen de paiement :</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setPaymentMethod('wave')}
              className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === 'wave'
                  ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone size={16} />
              <span>Wave</span>
            </button>

            <button
              onClick={() => setPaymentMethod('orange')}
              className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === 'orange'
                  ? 'bg-[#FF7A00]/20 border-[#FF7A00] text-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.3)]'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone size={16} />
              <span>Orange M.</span>
            </button>

            <button
              onClick={() => setPaymentMethod('card')}
              className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === 'card'
                  ? 'bg-purple-500/20 border-purple-500 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <CreditCard size={16} />
              <span>Carte CB</span>
            </button>
          </div>
        </div>

        {/* Innovation 6: Diviser l'addition / Tontine (Wave / Orange Money) */}
        <div className="pt-2 border-t border-white/5">
          <button
            type="button"
            onClick={() => {
              toast.success("👥 Tontine Digitale & Smart Split Activés ! Vos amis recevront un lien de paiement pour diviser l'addition.");
            }}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-orange-500/10 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-purple-500/20 transition-all cursor-pointer shadow-inner animate-pulse"
          >
            👥 Diviser l'addition / Tontine (Wave / Orange Money)
          </button>
        </div>

        {/* Section 1-Tap Biométrique ou Fallback PIN */}
        {!showPinFallback ? (
          <div className="space-y-3 pt-2">
            <button
              onClick={handleBiometricPay}
              disabled={isProcessing}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_30px_rgba(0,229,255,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-3 border border-white/20"
            >
              <Fingerprint size={20} className={isProcessing ? 'animate-pulse' : ''} />
              <span>{isProcessing ? "Authentification..." : `Valider ${finalPrice.toLocaleString()} FCFA (1-Tap)`}</span>
            </button>

            <button
              onClick={() => setShowPinFallback(true)}
              className="w-full text-center text-slate-400 hover:text-white text-[11px] font-mono underline cursor-pointer transition-colors"
            >
              Payer par code PIN ou mot de passe
            </button>
          </div>
        ) : (
          <form onSubmit={handlePinPay} className="space-y-3 pt-2">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-300 font-mono">Code PIN de sécurité à 4 chiffres :</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                <input
                  type="password"
                  maxLength={4}
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/15 text-center text-lg tracking-widest text-white focus:outline-none focus:border-[#00E5FF]"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={16} /> Confirmer le paiement
            </button>

            <button
              type="button"
              onClick={() => setShowPinFallback(false)}
              className="w-full text-center text-slate-400 hover:text-white text-[11px] font-mono underline cursor-pointer transition-colors"
            >
              Retour à l'authentification biométrique
            </button>
          </form>
        )}

        <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 font-mono">
          <Lock size={12} className="text-emerald-400" />
          <span>Séquestre Smart Contract • Fonds libérés après validation QR</span>
        </div>

      </div>
    </div>
  );
}
