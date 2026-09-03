'use client';

import React from 'react';
import { CheckCircle2, Heart, Package, MapPin, X } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';

type OrderSuccessModalProps = {
  order: any;
  onClose: () => void;
  isDarkMode: boolean;
};

export default function OrderSuccessModal({ order, onClose, isDarkMode }: OrderSuccessModalProps) {
  const handleClose = () => {
    triggerHapticClick();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-4 animate-fadeIn">
      <div className={`w-full max-w-sm rounded-3xl p-8 flex flex-col items-center text-center shadow-2xl border relative overflow-hidden ${
        isDarkMode ? 'bg-[#0A101D] border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-900'
      }`}>
        
        <button onClick={handleClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={20} />
        </button>

        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#00E5FF] via-[#0091FF] to-[#FF7A00]" />

        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 animate-bounce">
          <CheckCircle2 size={40} className="text-emerald-400" />
        </div>

        <h2 className="text-2xl font-black tracking-wider uppercase mb-2">Paiement Validé</h2>
        <p className="text-sm text-slate-400 mb-6">
          Votre commande a été traitée avec succès. Le vendeur prépare vos articles.
        </p>

        <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3 mb-6 text-left">
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <span className="text-xs text-slate-400 font-bold uppercase">Commande N°</span>
            <span className="text-sm font-mono font-black text-[#00E5FF]">{order.order_id}</span>
          </div>
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <span className="text-xs text-slate-400 font-bold uppercase">Moyen de Paiement</span>
            <span className="text-sm font-bold text-white">{order.method}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400 font-bold uppercase">Montant Total</span>
            <span className="text-lg font-mono font-black text-white">{order.amount.toLocaleString()} F</span>
          </div>
        </div>

        <div className="w-full p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-start gap-3">
          <Heart size={24} className="text-rose-500 flex-shrink-0 animate-pulse mt-1" />
          <div className="text-left">
            <h4 className="text-sm font-bold text-rose-400">Impact Solidaire FHT</h4>
            <p className="text-xs text-slate-300 mt-1">
              Merci ! ❤️ Votre achat a permis de verser <span className="font-bold text-rose-400">{order.donation.toLocaleString()} FCFA</span> à la Fondation Heaven Terrence.
            </p>
          </div>
        </div>

        <button 
          onClick={handleClose}
          className="mt-8 w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-bold transition-all"
        >
          Voir le suivi de livraison
        </button>
      </div>
    </div>
  );
}
