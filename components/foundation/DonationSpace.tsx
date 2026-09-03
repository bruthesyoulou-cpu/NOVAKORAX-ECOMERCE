'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, CreditCard, Sparkles, ShieldCheck, Gift, Check, ArrowRight, DollarSign } from 'lucide-react';

type DonationSpaceProps = {
  isDarkMode: boolean;
  data?: any;
};

export default function DonationSpace({ isDarkMode, data }: DonationSpaceProps) {
  const [donationType, setDonationType] = useState<'punctual' | 'subscription' | 'micro'>('punctual');
  const [amount, setAmount] = useState<number>(5000);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [donorName, setDonorName] = useState<string>('Malonga Youlou');
  const [paymentMethod, setPaymentMethod] = useState<'wave' | 'orange' | 'card'>('wave');

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = customAmount ? parseFloat(customAmount) : amount;
    if (!finalAmount || finalAmount <= 0) {
      toast.error("Veuillez entrer un montant valide.");
      return;
    }

    toast.success(`🎉 Don de ${finalAmount.toLocaleString()} FCFA validé avec succès ! Merci pour votre générosité, ${isAnonymous ? 'Donateur Anonyme' : donorName}.`);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 animate-fadeIn pb-16 text-white">
      
      {/* En-tête Espace de Dons */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Heart size={28} className="fill-[#00E5FF]/20" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Espace de Dons & Solidarité</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-300 uppercase">
                Sécurisé FHT
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Soutenez nos actions humanitaires en toute transparence.
            </p>
          </div>
        </div>
      </div>

      {/* Sélecteur de type de don */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { id: 'punctual', label: 'Don Ponctuel', desc: 'Soutien direct' },
          { id: 'subscription', label: 'Abonnement Solidaire', desc: 'Bons de réduction' },
          { id: 'micro', label: 'Micro-dons Market', desc: 'Arrondi automatique' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setDonationType(tab.id as any)}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
              donationType === tab.id 
                ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.3)]' 
                : 'bg-black/80 border-white/10 text-slate-400 hover:border-white/30'
            }`}
          >
            <h5 className="text-xs font-black text-white">{tab.label}</h5>
            <p className="text-[10px] text-slate-400">{tab.desc}</p>
          </button>
        ))}
      </div>

      {/* Formulaire de Don Principal */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
        
        {donationType === 'micro' ? (
          <div className="space-y-4 py-4 text-center">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold space-y-2">
              <p>🛒 <strong>Intégration Market Active :</strong> À chaque achat dépassant 10 000 FCFA cumulés, 100 FCFA sont automatiquement versés à la Fondation au nom de votre profil !</p>
              <p className="text-[11px] text-slate-400">Vous obtenez automatiquement le badge “Client solidaire” et des bons de réduction.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleDonate} className="space-y-6">
            
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase text-[#00E5FF] tracking-wider">Sélectionnez ou entrez un montant (FCFA) :</label>
              <div className="grid grid-cols-3 gap-3">
                {[2500, 5000, 10000, 25000, 50000, 100000].map((val) => (
                  <button
                    type="button"
                    key={val}
                    onClick={() => { setAmount(val); setCustomAmount(''); }}
                    className={`py-3.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                      amount === val && !customAmount ? 'bg-[#FF7A00] border-[#FF7A00] text-slate-950 shadow-[0_0_15px_rgba(255,122,0,0.4)]' : 'bg-white/5 border-white/10 text-white hover:border-white/30'
                    }`}
                  >
                    {val.toLocaleString()} FCFA
                  </button>
                ))}
              </div>

              <input 
                type="number"
                placeholder="Autre montant libre..."
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF] mt-2"
              />
            </div>

            {donationType === 'subscription' && (
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <span className="text-[10px] font-mono font-bold text-[#00E5FF] uppercase flex items-center gap-1">
                  <Gift size={14} /> Avantage Abonnement Solidaire
                </span>
                <p className="text-xs text-cyan-200">En optant pour un don mensuel récurrent, vous recevez un bon de réduction permanent de 15% sur tout le Market Novakorax et l'accès aux événements VIP.</p>
              </div>
            )}

            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Votre Nom / Pseudo</label>
                  <input 
                    type="text"
                    disabled={isAnonymous}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF] disabled:opacity-50"
                  />
                </div>

                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 rounded border-white/20 bg-black text-[#FF7A00] focus:ring-0 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-300">Rester Anonyme sur le Mur Solidaire</span>
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Mode de Paiement Sécurisé</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'wave', label: 'Wave Money' },
                    { id: 'orange', label: 'Orange Money' },
                    { id: 'card', label: 'Carte Bancaire' },
                  ].map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id as any)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        paymentMethod === m.id ? 'bg-[#0E244E] border-[#00E5FF] text-white' : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:opacity-90 transition-all flex items-center justify-center gap-2"
            >
              <ShieldCheck size={16} /> Valider le Don de {(customAmount ? parseFloat(customAmount || '0') : amount).toLocaleString()} FCFA →
            </button>

          </form>
        )}

      </div>

    </div>
  );
}