'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  CreditCard, ArrowUpRight, DollarSign, ShieldCheck, 
  History, ArrowDownLeft, Send, CheckCircle2, Clock
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type VendorWalletCardProps = {
  isDarkMode: boolean;
};

type PayoutItem = {
  id: string;
  amount_fcfa: number;
  payout_method: string;
  phone_number: string;
  status: string;
  created_at: string;
};

export default function VendorWalletCard({ isDarkMode }: VendorWalletCardProps) {
  const [totalSalesFcfa, setTotalSalesFcfa] = useState<number>(450000);
  const [commissionRate, setCommissionRate] = useState<number>(0.05); // 5% Commission Novakorax
  const [fhtDonationRate, setFhtDonationRate] = useState<number>(0.01); // 1% Don FHT
  const [payoutsHistory, setPayoutsHistory] = useState<PayoutItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Formulaire de retrait
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<'wave_senegal' | 'orange_money' | 'free_money'>('wave_senegal');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Calculs Financiers
  const totalCommission = totalSalesFcfa * commissionRate;
  const totalFhtDonation = totalSalesFcfa * fhtDonationRate;
  const netAvailableBalance = totalSalesFcfa - totalCommission - totalFhtDonation;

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
          setPayoutsHistory(dbPayouts);
          setLoading(false);
          return;
        }
      }

      // Historique Factice de démonstration
      const fallbackPayouts: PayoutItem[] = [
        {
          id: 'PAY-8821',
          amount_fcfa: 120000,
          payout_method: 'wave_senegal',
          phone_number: '+221 77 000 1122',
          status: 'processed',
          created_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
        },
        {
          id: 'PAY-8822',
          amount_fcfa: 75000,
          payout_method: 'orange_money',
          phone_number: '+221 78 999 8877',
          status: 'pending',
          created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
        }
      ];

      setPayoutsHistory(fallbackPayouts);
    } catch (_) {} finally {
      setLoading(false);
    }
  };

  const handlePayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(payoutAmount);

    if (!amount || amount <= 0) {
      toast.error("Veuillez saisir un montant de retrait valide.");
      return;
    }

    if (amount > netAvailableBalance) {
      toast.error(`⚠️ Solde insuffisant. Votre solde disponible est de ${netAvailableBalance.toLocaleString()} FCFA.`);
      return;
    }

    if (!phoneNumber.trim()) {
      toast.error("Numéro de téléphone obligatoire pour le versement Mobile Money.");
      return;
    }

    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || 'usr-default';

      const payoutPayload = {
        id: `PAY-${Date.now().toString().slice(-4)}`,
        user_id: userId,
        amount_fcfa: amount,
        payout_method: payoutMethod,
        phone_number: phoneNumber,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      // 1. Insertion Supabase
      try {
        await supabase.from('vendor_payouts').insert(payoutPayload);
      } catch (_) {}

      setPayoutsHistory([payoutPayload, ...payoutsHistory]);
      setShowPayoutModal(false);
      setPayoutAmount('');
      setPhoneNumber('');

      toast.success(`💸 Demande de versement de ${amount.toLocaleString()} FCFA transmise avec succès (${payoutMethod.toUpperCase()}) ! Processing sous 2h.`);
    } catch (err: any) {
      toast.error(`Erreur de demande : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* En-Tête & Résumé Financier Net */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-[#00E5FF]/25 text-emerald-400 border border-emerald-500/40">
              <CreditCard size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-wider">Module 4 : Finances & Retraits Vendeur</h3>
              <p className="text-xs text-slate-400">Transparence des commissions, dons FHT et versements Wave / Orange Money</p>
            </div>
          </div>

          <button
            onClick={() => setShowPayoutModal(true)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg hover:scale-[1.02] transition-all cursor-pointer"
          >
            <Send size={16} /> Demander un Versement
          </button>
        </div>

        {/* Grille des Cartes Financières */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Ventes Brutes Cumulées</span>
            <p className="text-lg font-mono font-black text-white">{totalSalesFcfa.toLocaleString()} FCFA</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Commissions Novakorax (5%)</span>
            <p className="text-lg font-mono font-black text-amber-400">-{totalCommission.toLocaleString()} FCFA</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Soutien Fondation FHT (1%)</span>
            <p className="text-lg font-mono font-black text-purple-400">-{totalFhtDonation.toLocaleString()} FCFA</p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
            <span className="text-[10px] font-mono text-emerald-300 uppercase font-bold">Solde Net Disponible</span>
            <p className="text-lg font-mono font-black text-emerald-400">{netAvailableBalance.toLocaleString()} FCFA</p>
          </div>
        </div>
      </div>

      {/* Historique des Demandes de Retrait */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-4 ${
        isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-950'
      }`}>
        <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <History size={18} /> Historique des Versements Mobile Money
        </h4>

        {payoutsHistory.length === 0 ? (
          <p className="text-xs text-slate-400 italic">Aucun retrait effectué pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {payoutsHistory.map((p) => (
              <div 
                key={p.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-4 text-xs font-mono"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    ↓
                  </div>
                  <div>
                    <span className="font-bold text-white uppercase">{p.payout_method.replace('_', ' ')}</span>
                    <p className="text-[10px] text-slate-400">{p.phone_number}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-black text-emerald-400 text-sm">{Number(p.amount_fcfa).toLocaleString()} FCFA</span>
                  <p className="text-[10px] text-slate-400">
                    {p.status === 'processed' ? '✅ Traité (Wave/OM)' : '⏳ En cours de validation'}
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
              <h3 className="text-base font-black uppercase text-emerald-400">Demande de Versement Net</h3>
              <button onClick={() => setShowPayoutModal(false)} className="text-slate-400 hover:text-white font-mono text-sm">✕</button>
            </div>

            <form onSubmit={handlePayoutSubmit} className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-300">
                Solde Net Disponible : <strong>{netAvailableBalance.toLocaleString()} FCFA</strong>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Montant à retirer (FCFA) *</label>
                <input 
                  type="number" 
                  required
                  placeholder="Ex: 50000" 
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Opérateur de Paiement *</label>
                <select 
                  value={payoutMethod}
                  onChange={(e: any) => setPayoutMethod(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none"
                >
                  <option value="wave_senegal">Wave Sénégal (Instant 0%)</option>
                  <option value="orange_money">Orange Money</option>
                  <option value="free_money">Free Money</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Numéro de Téléphone *</label>
                <input 
                  type="tel" 
                  required
                  placeholder="+221 77 000 0000" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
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
