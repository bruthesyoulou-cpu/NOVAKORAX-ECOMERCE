'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, CreditCard, Smartphone, X, Sparkles, CheckCircle2 } from 'lucide-react';

type CheckoutModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  totalAmount: number;
  onSuccessfulCheckout: () => void;
};

export default function CheckoutModal({
  isOpen,
  onClose,
  isDarkMode,
  totalAmount,
  onSuccessfulCheckout,
}: CheckoutModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'mobile' | 'card'>('mobile');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'mobile' && !phoneNumber.trim()) {
      toast.error("Veuillez entrer votre numéro Mobile Money.");
      return;
    }

    setIsProcessing(true);
    toast.info("🔒 IA Master & Gouvernance : Sécurisation de la transaction...");

    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      toast.success("🎉 Paiement validé avec succès ! Commande enregistrée.");
      
      setTimeout(() => {
        setIsSuccess(false);
        onSuccessfulCheckout();
        onClose();
      }, 1500);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl relative space-y-6 ${
        isDarkMode ? 'bg-[#0E244E] border-[#00E5FF]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
      }`}>
        
        {/* Bouton de fermeture */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* En-tête */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Paiement Sécurisé IA</h3>
            <p className="text-xs text-slate-400">Validation instantanée de votre commande</p>
          </div>
        </div>

        {isSuccess ? (
          <div className="py-10 text-center space-y-3 animate-fadeIn">
            <CheckCircle2 size={50} className="mx-auto text-emerald-400 animate-bounce" />
            <h4 className="text-base font-black">Transaction Réussie !</h4>
            <p className="text-xs text-slate-400">Merci pour votre confiance sur NOVAKORAX.</p>
          </div>
        ) : (
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            
            {/* Montant total */}
            <div className="p-4 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">Montant total à régler</span>
              <span className="text-base font-mono font-black text-[#FF7A00]">
                {totalAmount.toLocaleString()} FCFA
              </span>
            </div>

            {/* Choix du mode de paiement */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Mode de paiement</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mobile')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'mobile' 
                      ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 border-transparent shadow-[0_0_15px_rgba(0,229,255,0.3)]' 
                      : 'bg-black/20 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone size={15} /> Mobile Money
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'card' 
                      ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 border-transparent shadow-[0_0_15px_rgba(0,229,255,0.3)]' 
                      : 'bg-black/20 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <CreditCard size={15} /> Carte Bancaire
                </button>
              </div>
            </div>

            {/* Champ conditionnel selon le mode */}
            {paymentMethod === 'mobile' ? (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-medium">Numéro de téléphone (Mobile Money)</label>
                <input
                  type="tel"
                  placeholder="Ex: +242 XX XXX XXXX"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00E5FF] transition-all font-mono"
                />
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-center text-xs text-slate-400">
                Redirection sécurisée vers la passerelle de paiement par carte.
              </div>
            )}

            {/* Bouton de validation */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 cursor-pointer flex items-center justify-center gap-2 transition-all"
            >
              {isProcessing ? (
                <>
                  <Sparkles size={16} className="animate-spin" /> Traitement en cours...
                </>
              ) : (
                <>
                  <ShieldCheck size={16} /> Confirmer et Payer ({totalAmount.toLocaleString()} FCFA)
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}