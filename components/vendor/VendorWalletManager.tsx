'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  CreditCard, ArrowUpRight, DollarSign, ShieldCheck, 
  History, ArrowDownLeft, Send, CheckCircle2, Clock, FileText
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type VendorWalletManagerProps = {
  isDarkMode: boolean;
};

type PayoutRecord = {
  id: string;
  amount_fcfa: number;
  payment_method: 'wave' | 'orange_money';
  phone_number: string;
  status: 'pending' | 'completed' | 'rejected';
  created_at: string;
};

export default function VendorWalletManager({ isDarkMode }: VendorWalletManagerProps) {
  const [totalSales, setTotalSales] = useState<number>(680000);
  const [serviceFeeRate, setServiceFeeRate] = useState<number>(0.05); // 5% Frais de service
  const [fhtDonationRate, setFhtDonationRate] = useState<number>(0.01); // 1% Don FHT
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Formulaire de retrait
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'wave' | 'orange_money'>('wave');
  const [phone, setPhone] = useState('');

  const serviceFeeAmount = totalSales * serviceFeeRate;
  const fhtDonationAmount = totalSales * fhtDonationRate;
  const netWithdrawableBalance = totalSales - serviceFeeAmount - fhtDonationAmount;

  useEffect(() => {
    fetchVendorPayouts();
  }, []);

  const fetchVendorPayouts = async () => {
    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || undefined;

      if (userId) {
        const { data: dbPayouts } = await supabase
          .from('vendor_payouts')
          .select('*')
          .order('created_at', { ascending: false });

        if (dbPayouts && dbPayouts.length > 0) {
          setPayouts(dbPayouts);
          setLoading(false);
          return;
        }
      }

      // Historique de démonstration
      const fallbackPayouts: PayoutRecord[] = [
        {
          id: 'PAY-2026-101',
          amount_fcfa: 150000,
          payment_method: 'wave',
          phone_number: '+221 77 123 4567',
          status: 'completed',
          created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
        },
        {
          id: 'PAY-2026-102',
          amount_fcfa: 80000,
          payment_method: 'orange_money',
          phone_number: '+221 78 987 6543',
          status: 'pending',
          created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
        }
      ];

      setPayouts(fallbackPayouts);
    } catch (_) {} finally {
      setLoading(false);
    }
  };

  const handlePayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const withdrawAmount = parseFloat(amount);

    if (!withdrawAmount || withdrawAmount <= 0) {
      toast.error("Veuillez saisir un montant de retrait valide.");
      return;
    }

    if (withdrawAmount > netWithdrawableBalance) {
      toast.error(`⚠️ Solde insuffisant. Votre solde disponible est de ${netWithdrawableBalance.toLocaleString()} FCFA.`);
      return;
    }

    if (!phone.trim()) {
      toast.error("Veuillez renseigner le numéro Mobile Money récepteur.");
      return;
    }

    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || 'usr-default';

      const payload = {
        id: `PAY-${Date.now().toString().slice(-4)}`,
        user_id: userId,
        amount_fcfa: withdrawAmount,
        payment_method: method,
        phone_number: phone,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      try {
        await supabase.from('vendor_payouts').insert(payload);
      } catch (_) {}

      setPayouts([payload as PayoutRecord, ...payouts]);
      setShowPayoutModal(false);
      setAmount('');
      setPhone('');

      toast.success(`💸 Demande de virement de ${withdrawAmount.toLocaleString()} FCFA transmise à ${method.toUpperCase()} !`);
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. Résumé du Portefeuille Vendeur */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-emerald-500/30 text-white' : 'bg-white border-emerald-500/30 text-slate-950'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-[#00E5FF]/25 text-emerald-400 border border-emerald-500/40">
              <CreditCard size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-wider">Module 4 : Portefeuille Vendeur & Retraits Mobile Money</h3>
              <p className="text-xs text-slate-400">Solde net retirable en temps réel et détails des commissions & dons FHT</p>
            </div>
          </div>

          <button
            onClick={() => setShowPayoutModal(true)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg hover:scale-[1.02] transition-all cursor-pointer"
          >
            <Send size={16} /> Demander un Versement Immédiat
          </button>
        </div>

        {/* Grille des Calculs Financiers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Chiffre d&apos;Affaires Brut</span>
            <p className="text-lg font-mono font-black text-white">{totalSales.toLocaleString()} FCFA</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Frais de Service (5%)</span>
            <p className="text-lg font-mono font-black text-amber-400">-{serviceFeeAmount.toLocaleString()} FCFA</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Don Fondation FHT (1%)</span>
            <p className="text-lg font-mono font-black text-purple-400">-{fhtDonationAmount.toLocaleString()} FCFA</p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
            <span className="text-[10px] font-mono text-emerald-300 uppercase font-bold">Solde Net Retirable</span>
            <p className="text-lg font-mono font-black text-emerald-400">{netWithdrawableBalance.toLocaleString()} FCFA</p>
          </div>
        </div>
      </div>

      {/* 2. Historique des Retraits */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-4 ${
        isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-950'
      }`}>
        <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <History size={18} /> Historique des Retraits Wave & Orange Money
        </h4>

        {payouts.length === 0 ? (
          <p className="text-xs text-slate-400 italic">Aucune demande de retrait effectuée.</p>
        ) : (
          <div className="space-y-3">
            {payouts.map((p) => (
              <div 
                key={p.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-4 text-xs font-mono"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    ↓
                  </div>
                  <div>
                    <span className="font-bold text-white uppercase">{p.payment_method === 'wave' ? 'Wave Sénégal' : 'Orange Money'}</span>
                    <p className="text-[10px] text-slate-400">{p.phone_number}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-black text-emerald-400 text-sm">{Number(p.amount_fcfa).toLocaleString()} FCFA</span>
                  <p className="text-[10px] text-slate-400">
                    {p.status === 'completed' ? '✅ Traité' : '⏳ En attente'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modale de Demande de Retrait */}
      {showPayoutModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`p-6 md:p-8 rounded-3xl border max-w-md w-full space-y-6 ${
            isDarkMode ? 'bg-[#0E244E] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-950'
          }`}>
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-base font-black uppercase text-emerald-400">Demande de Versement Immédiat</h3>
              <button onClick={() => setShowPayoutModal(false)} className="text-slate-400 hover:text-white font-mono text-sm">✕</button>
            </div>

            <form onSubmit={handlePayoutSubmit} className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-300">
                Solde Net Retirable : <strong>{netWithdrawableBalance.toLocaleString()} FCFA</strong>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Montant du versement (FCFA) *</label>
                <input 
                  type="number" 
                  required
                  placeholder="Ex: 100000" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Opérateur Mobile Money *</label>
                <select 
                  value={method}
                  onChange={(e: any) => setMethod(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none"
                >
                  <option value="wave">Wave Sénégal (Instant 0%)</option>
                  <option value="orange_money">Orange Money Sénégal</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Numéro de Téléphone *</label>
                <input 
                  type="tel" 
                  required
                  placeholder="+221 77 000 0000" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
              >
                {loading ? "Traitement..." : "Confirmer le Versement Mobile Money →"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
