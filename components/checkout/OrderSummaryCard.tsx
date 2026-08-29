'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { 
  ShoppingBag, ShieldCheck, ArrowRight, Heart, QrCode, 
  CheckCircle2, RefreshCw, Lock, Sparkles, Truck 
} from 'lucide-react';
import PromoCodeInput from './PromoCodeInput';
import PaymentMethodSelector, { PaymentMethod } from './PaymentMethodSelector';

type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  storeOrigin: string;
};

type OrderSummaryCardProps = {
  items: OrderItem[];
  isDarkMode?: boolean;
  onOrderComplete?: (orderData: any) => void;
};

export default function OrderSummaryCard({
  items,
  isDarkMode = true,
  onOrderComplete
}: OrderSummaryCardProps) {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('wave');
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [appliedCode, setAppliedCode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any | null>(null);

  // Calculations
  const rawSubtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = Math.round(rawSubtotal * 0.05);
  const deliveryFee = 3000;

  // 🛡️ Protection du Don FHT : 2% calculé sur le sous-total brut initial
  const fhtSolidarityDonation = Math.round(rawSubtotal * 0.02);

  // Total final déduisant la remise promo sans affecter le don FHT
  const finalTotal = Math.max(0, rawSubtotal + tax + deliveryFee + fhtSolidarityDonation - promoDiscount);

  const handleApplyPromo = (promoData: { code: string; discountAmount: number }) => {
    setAppliedCode(promoData.code);
    setPromoDiscount(promoData.discountAmount);
  };

  const handleRemovePromo = () => {
    setAppliedCode('');
    setPromoDiscount(0);
  };

  const handleProceedPayment = async () => {
    if (items.length === 0) {
      toast.error("Votre panier est vide.");
      return;
    }

    setLoading(true);
    toast.info(`🤖 IA Master : Initialisation de la passerelle ${selectedPaymentMethod.toUpperCase()}...`);

    setTimeout(() => {
      setLoading(false);
      const orderId = `NKX-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${orderId}`;

      const orderData = {
        orderId,
        items,
        paymentMethod: selectedPaymentMethod,
        rawSubtotal,
        promoCode: appliedCode || 'AUCUN',
        promoDiscount,
        fhtSolidarityDonation,
        finalTotal,
        qrCodeUrl: qrUrl,
        date: new Date().toLocaleString()
      };

      setOrderSuccess(orderData);
      if (onOrderComplete) onOrderComplete(orderData);
      toast.success(`🎉 Commande ${orderId} payée avec succès via ${selectedPaymentMethod.toUpperCase()} ! (${fhtSolidarityDonation.toLocaleString()} FCFA reversés à la Fondation FHT)`);
    }, 1500);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-Tête */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <ShoppingBag size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider bg-gradient-to-r from-white via-[#00E5FF] to-[#FF7A00] bg-clip-text text-transparent">
              Récapitulatif de Commande & Paiement
            </h3>
            <p className="text-xs text-slate-400">Tunnel de validation avec logos vectoriels et protection FHT</p>
          </div>
        </div>
      </div>

      {orderSuccess ? (
        /* VUE SUCCÈS COMMANDE & QR CODE SÉCURISÉ */
        <div className="text-center space-y-6 py-6 animate-fadeIn">
          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)]">
            <CheckCircle2 size={44} />
          </div>

          <div className="space-y-1">
            <h4 className="text-xl font-black uppercase text-white">Paiement Validé avec Succès !</h4>
            <p className="text-xs text-cyan-300 font-mono">N° de Suivi : {orderSuccess.orderId}</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/50 border border-white/10 max-w-sm mx-auto space-y-3">
            <img src={orderSuccess.qrCodeUrl} alt="QR Code" className="w-36 h-36 mx-auto rounded-xl border p-2 bg-white" />
            <p className="text-[10px] font-mono text-slate-300 uppercase font-bold">
              QR Code d&apos;enlèvement scannable par le livreur
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono text-center">
            ❤️ Don Solidaire FHT : <strong>{orderSuccess.fhtSolidarityDonation.toLocaleString()} FCFA</strong> versés à la Fondation.
          </div>

          <button
            onClick={() => setOrderSuccess(null)}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition-all cursor-pointer"
          >
            Nouvelle Commande
          </button>
        </div>
      ) : (
        /* FORMULAIRE TUNNEL DE COMMANDE */
        <div className="space-y-6">
          
          {/* 1. SELECTIONS DES MOYENS DE PAIEMENT VECTORIELS (WAVE / ORANGE MONEY / FREE MONEY / CARTE) */}
          <PaymentMethodSelector
            selectedMethod={selectedPaymentMethod}
            onSelectMethod={(m) => setSelectedPaymentMethod(m)}
            isDarkMode={isDarkMode}
          />

          {/* 2. CHAMP CODE PROMO DYNAMIQUE AVEC VALIDATION SUPABASE */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#FF7A00]" /> Saisir un Code Promo
            </label>
            <PromoCodeInput
              orderAmount={rawSubtotal}
              onApplyPromo={handleApplyPromo}
              onRemovePromo={handleRemovePromo}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* 3. DÉTAILS FINANCIERS & PROTECTION DU DON FHT */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5 font-mono text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Sous-total articles ({items.length}) :</span>
              <span className="font-bold">{rawSubtotal.toLocaleString()} FCFA</span>
            </div>

            <div className="flex justify-between text-slate-300">
              <span>TVA (5%) :</span>
              <span>+{tax.toLocaleString()} FCFA</span>
            </div>

            <div className="flex justify-between text-slate-300">
              <span>Livraison Express :</span>
              <span>+{deliveryFee.toLocaleString()} FCFA</span>
            </div>

            {/* Quote-part solidaire FHT préservée */}
            <div className="flex justify-between text-amber-400 font-bold border-t border-white/10 pt-2">
              <span className="flex items-center gap-1">
                <Heart size={13} className="fill-current text-rose-500" /> Don Fondation FHT (2%) :
              </span>
              <span>+{fhtSolidarityDonation.toLocaleString()} FCFA</span>
            </div>

            {/* Remise promo si appliquée */}
            {promoDiscount > 0 && (
              <div className="flex justify-between text-emerald-400 font-bold">
                <span>Remise Code ({appliedCode}) :</span>
                <span>-{promoDiscount.toLocaleString()} FCFA</span>
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-white/15 text-sm">
              <span className="font-black text-white uppercase">Total Final à Régler :</span>
              <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-white to-[#FF7A00]">
                {finalTotal.toLocaleString()} FCFA
              </span>
            </div>
          </div>

          {/* 4. BOUTON DE VALIDATION DU PAIEMENT */}
          <button
            onClick={handleProceedPayment}
            disabled={loading || items.length === 0}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#00E5FF] via-cyan-400 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl shadow-[#00E5FF]/20 hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                <span>Paiement {selectedPaymentMethod.toUpperCase()} en cours...</span>
              </>
            ) : (
              <>
                <Lock size={18} />
                <span>Valider et Payer via {selectedPaymentMethod.toUpperCase()} ({finalTotal.toLocaleString()} FCFA) →</span>
              </>
            )}
          </button>

        </div>
      )}

    </div>
  );
}
