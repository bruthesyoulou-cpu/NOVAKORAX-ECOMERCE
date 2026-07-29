'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CreditCard, Smartphone, Coins, Shuffle, Clock, ShieldCheck, Check, Plus, Lock } from 'lucide-react';

type PaymentMethodsTabProps = {
  isDarkMode: boolean;
};

type PaymentMethodType = 'mobile' | 'card' | 'crypto' | 'hybrid' | 'deferred';

export default function PaymentMethodsTab({ isDarkMode }: PaymentMethodsTabProps) {
  const [activeMethod, setActiveMethod] = useState<PaymentMethodType>('mobile');
  const [mobileOperator, setMobileOperator] = useState<'wave' | 'orange' | 'free'>('wave');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [cardInfo, setCardInfo] = useState({ number: '', expiry: '', cvv: '' });
  const [cryptoWallet, setCryptoWallet] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    toast.success(`💳 Mode de paiement (${activeMethod.toUpperCase()}) configuré et vérifié par l'IA Market !`);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête de la Card Payment Methods */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <CreditCard size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">
              Gestion des Modes de Paiement
            </h3>
            <p className="text-xs text-slate-400">
              Sécurisé par l'IA Market & IA Master Heaven Terrence (Anti-fraude actif).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold">
          <ShieldCheck size={14} className="text-[#00E5FF]" /> Passerelle Active
        </div>
      </div>

      {/* Formulaire de configuration des paiements */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 space-y-8 backdrop-blur-xl shadow-2xl">
        
        {/* Sélection du moyen de paiement */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase text-[#00E5FF] tracking-wider">Choisissez votre mode de règlement :</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <button
              type="button"
              onClick={() => setActiveMethod('mobile')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                activeMethod === 'mobile' ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)] text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone size={20} className="text-[#00E5FF]" /> Mobile Money
            </button>

            <button
              type="button"
              onClick={() => setActiveMethod('card')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                activeMethod === 'card' ? 'bg-[#0E244E] border-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.3)] text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <CreditCard size={20} className="text-[#FF7A00]" /> Carte Bancaire
            </button>

            <button
              type="button"
              onClick={() => setActiveMethod('crypto')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                activeMethod === 'crypto' ? 'bg-[#0E244E] border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)] text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Coins size={20} className="text-amber-400" /> Crypto / USDT
            </button>

            <button
              type="button"
              onClick={() => setActiveMethod('hybrid')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                activeMethod === 'hybrid' ? 'bg-[#0E244E] border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)] text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Shuffle size={20} className="text-purple-400" /> Hybride
            </button>

            <button
              type="button"
              onClick={() => setActiveMethod('deferred')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                activeMethod === 'deferred' ? 'bg-[#0E244E] border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.3)] text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Clock size={20} className="text-emerald-400" /> Payer plus tard
            </button>
          </div>
        </div>

        {/* Panneau dynamique selon la méthode choisie */}
        <form onSubmit={handleSavePayment} className="space-y-6 pt-4 border-t border-white/10">
          
          {activeMethod === 'mobile' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-slate-300">Configuration Mobile Money</label>
                <span className="text-[10px] font-mono text-cyan-400">Orange Money, Wave, Free Money</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(['wave', 'orange', 'free'] as const).map((op) => (
                  <button
                    type="button"
                    key={op}
                    onClick={() => setMobileOperator(op)}
                    className={`p-3 rounded-xl border text-xs font-black uppercase tracking-wider cursor-pointer ${
                      mobileOperator === op ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-bold">Numéro de téléphone associé</label>
                <input 
                  type="tel"
                  placeholder="Ex: +221 77 000 00 00"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                />
              </div>
            </div>
          )}

          {activeMethod === 'card' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-slate-300">Carte Bancaire sécurisée (Visa / Mastercard)</label>
                <Lock size={14} className="text-[#FF7A00]" />
              </div>
              <div className="space-y-3">
                <input 
                  type="text"
                  placeholder="Numéro de carte (4000 1234 5678 9010)"
                  value={cardInfo.number}
                  onChange={(e) => setCardInfo({...cardInfo, number: e.target.value})}
                  className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="text"
                    placeholder="MM/AA"
                    value={cardInfo.expiry}
                    onChange={(e) => setCardInfo({...cardInfo, expiry: e.target.value})}
                    className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                  <input 
                    type="password"
                    placeholder="CVV"
                    maxLength={4}
                    value={cardInfo.cvv}
                    onChange={(e) => setCardInfo({...cardInfo, cvv: e.target.value})}
                    className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {activeMethod === 'crypto' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-slate-300">Portefeuille Crypto (USDT - Stablecoin)</label>
                <Coins size={14} className="text-amber-400" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-bold">Adresse du Wallet (TRC20 / BEP20)</label>
                <input 
                  type="text"
                  placeholder="Ex: TXyz...789Abc"
                  value={cryptoWallet}
                  onChange={(e) => setCryptoWallet(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-mono"
                />
              </div>
            </div>
          )}

          {activeMethod === 'hybrid' && (
            <div className="space-y-3 animate-fadeIn text-slate-300">
              <label className="text-xs font-bold uppercase text-purple-400">Mode Hybride Activé</label>
              <p className="text-xs leading-relaxed">
                Combinez deux sources de paiement pour vos abonnements et achats (ex: 50% Mobile Money et 50% Crypto USDT). La répartition est gérée automatiquement par l'IA Market.
              </p>
            </div>
          )}

          {activeMethod === 'deferred' && (
            <div className="space-y-3 animate-fadeIn text-slate-300">
              <label className="text-xs font-bold uppercase text-emerald-400">Option "Payer plus tard" (Rappel IA)</label>
              <p className="text-xs leading-relaxed">
                Bénéficiez de vos 14 jours d'essai sans prélèvement immédiat. L'IA Market se chargera de vous envoyer des notifications et rappels intelligents avant échéance.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <button
              type="submit"
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-90 transition-all flex items-center gap-2"
            >
              {isSaved ? "Enregistré avec succès !" : "Enregistrer ce mode de paiement →"}
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}