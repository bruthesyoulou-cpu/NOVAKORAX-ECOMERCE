'use client';

import React, { useState } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Wallet, ArrowRight, ShieldCheck } from 'lucide-react';

export default function VendorWalletManager({ shopId }: { shopId: string }) {
  const [amount, setAmount] = useState('');
  const [provider, setProvider] = useState<'wave' | 'orange_money'>('wave');
  const [loading, setLoading] = useState(false);

  // Solde disponible fictif pour la démo
  const availableBalance = 450000;

  const handleWithdraw = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0 || val > availableBalance) {
      toast.error("Montant invalide ou solde insuffisant.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from('vendor_payouts').insert({
        shop_id: shopId,
        amount: val,
        provider: provider,
        status: 'pending'
      });

      if (!error) {
        toast.success(`Demande de virement de ${val.toLocaleString('fr-FR')} FCFA envoyée avec succès !`);
        setAmount('');
      } else {
        toast.error("Erreur lors de la demande de virement.");
      }
    } catch (err: unknown) {
      toast.error("Erreur inattendue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
      {/* SOLDE */}
      <div className="bg-black/20 border border-emerald-500/30 rounded-3xl p-8 flex flex-col justify-center items-center text-center relative overflow-hidden">
         <div className="absolute top-0 right-0 p-3 opacity-20"><Wallet size={120} /></div>
         <h3 className="text-xs text-emerald-400 font-bold uppercase tracking-widest z-10">Solde Net Disponible</h3>
         <h1 className="text-4xl sm:text-5xl font-black text-white mt-4 z-10">{availableBalance.toLocaleString('fr-FR')} <span className="text-2xl text-slate-400">FCFA</span></h1>
         <div className="mt-6 px-4 py-2 bg-emerald-500/10 rounded-full flex items-center gap-2 text-xs font-bold text-emerald-400 z-10 border border-emerald-500/20">
            <ShieldCheck size={14} /> Fonds sécurisés & prêts au retrait
         </div>
      </div>

      {/* DEMANDE DE VIREMENT */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
         <h3 className="text-sm font-black text-white uppercase tracking-wider">Demande de Virement Immédiat</h3>
         
         <div className="space-y-2">
            <label className="text-xs text-slate-400 font-bold">Montant (FCFA)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} max={availableBalance} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white font-black text-lg outline-none focus:border-emerald-500" placeholder="Ex: 50000" />
         </div>

         <div className="space-y-2">
            <label className="text-xs text-slate-400 font-bold">Méthode de Paiement</label>
            <div className="grid grid-cols-2 gap-3">
               <button onClick={() => setProvider('wave')} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${provider === 'wave' ? 'bg-[#00A8FF]/20 border-[#00A8FF]' : 'bg-black/20 border-white/10'}`}>
                  {/* SVG Wave Placeholder */}
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" fill="#00A8FF"/><path d="M8 12L11 15L16 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  <span className="text-xs font-black text-white">Wave Sénégal</span>
               </button>
               <button onClick={() => setProvider('orange_money')} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${provider === 'orange_money' ? 'bg-[#FF6600]/20 border-[#FF6600]' : 'bg-black/20 border-white/10'}`}>
                  {/* SVG OM Placeholder */}
                  <div className="w-8 h-8 bg-[#FF6600] rounded-md flex items-center justify-center"><span className="text-white font-black text-lg leading-none">O</span></div>
                  <span className="text-xs font-black text-white">Orange Money</span>
               </button>
            </div>
         </div>

         <button onClick={handleWithdraw} disabled={loading} className="w-full py-4 rounded-xl bg-white text-black font-black uppercase tracking-wider hover:bg-slate-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? 'Traitement...' : <>Transférer les fonds <ArrowRight size={16} /></>}
         </button>
      </div>
    </div>
  );
}
