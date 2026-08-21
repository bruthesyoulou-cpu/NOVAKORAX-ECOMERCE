'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Zap, X, ShieldCheck } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHaptic, triggerHapticSuccess, triggerHapticError, triggerHapticClick } from '@/utils/haptic';

type OneClickBuyButtonProps = {
  productId: string;
  size?: string;
  color?: string;
  price: number;
  isDarkMode: boolean;
  onSuccess?: () => void;
};

export default function OneClickBuyButton({ productId, size, color, price, isDarkMode, onSuccess }: OneClickBuyButtonProps) {
  const [isPending, setIsPending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleStartPurchase = () => {
    triggerHapticClick();
    setCountdown(2); // Délai de 2 secondes pour annulation rapide
    setIsPending(true);

    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          executePurchase();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCancelPurchase = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPending(false);
    setCountdown(0);
    toast.error("Achat annulé !");
    triggerHapticClick();
  };

  const executePurchase = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Veuillez vous connecter pour utiliser l'Achat 1-Clic.");
        setIsPending(false);
        triggerHapticError();
        return;
      }

      toast.loading("IA Master : Finalisation de la transaction express...");

      const response = await fetch('/api/checkout/one-click', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          productId,
          quantity: 1,
          size,
          color,
          provider: 'stripe'
        })
      });

      const resData = await response.json();
      toast.dismiss();

      if (!response.ok) {
        throw new Error(resData.error || "Une erreur est survenue lors de l'achat.");
      }

      triggerHapticSuccess();
      toast.success(
        <div className="space-y-1">
          <p className="font-bold text-emerald-400">🚀 Achat 1-Clic Confirmé !</p>
          <p className="text-[10px] text-slate-300">Commande N° : <span className="font-mono text-cyan-300">{resData.orderNumber}</span></p>
          <p className="text-[10px] text-slate-350">Livraison : {resData.deliveryAddress}</p>
        </div>,
        { duration: 6000 }
      );

      setIsPending(false);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Impossible de finaliser l'achat.");
      triggerHapticError();
      setIsPending(false);
    }
  };

  return (
    <div className="relative w-full">
      {isPending ? (
        <button
          type="button"
          onClick={handleCancelPurchase}
          className="w-full py-3 px-4 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg animate-pulse"
        >
          <X size={15} />
          <span>Annuler l'Achat ({countdown}s)</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleStartPurchase}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00E5FF] hover:opacity-90 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
        >
          <Zap size={15} fill="currentColor" />
          <span>Acheter en 1-Clic</span>
        </button>
      )}

      {isPending && (
        <div className="absolute -top-12 left-0 right-0 mx-auto w-max px-3 py-1.5 rounded-full bg-cyan-950/90 border border-cyan-400/30 text-[10px] font-mono text-cyan-300 flex items-center gap-1.5 shadow-xl animate-fadeIn">
          <ShieldCheck size={12} className="text-[#00E5FF] animate-pulse" />
          Sécurisé par IA Master (2% FHT)
        </div>
      )}
    </div>
  );
}
