'use client';

import React, { useState, useEffect } from 'react';
import { X, Wallet, ArrowUpRight, CheckCircle2, Heart, Award, ArrowDownLeft } from 'lucide-react';
import { triggerHapticClick, triggerHapticSuccess, triggerHapticWarning } from '@/utils/haptic';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

type CourierWalletModalProps = {
  isOpen: boolean;
  onClose: () => void;
  courierId?: string;
};

export default function CourierWalletModal({
  isOpen,
  onClose,
  courierId
}: CourierWalletModalProps) {
  const [balance, setBalance] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [fhtImpact, setFhtImpact] = useState(0);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [withdrawalMethod, setWithdrawalMethod] = useState<'wave' | 'om'>('wave');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [realCourierId, setRealCourierId] = useState<string | null>(courierId || null);

  // Charger les données du portefeuille et historique
  useEffect(() => {
    if (!isOpen) return;

    async function loadWalletData() {
      try {
        let currentCourierId = realCourierId;
        
        if (!currentCourierId) {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;

          const { data: courier } = await supabase
            .from('couriers')
            .select('id, balance, total_earned')
            .eq('profile_id', user.id)
            .single();
          
          if (courier) {
            currentCourierId = courier.id;
            setRealCourierId(courier.id);
            setBalance(Number(courier.balance || 0));
            setTotalEarned(Number(courier.total_earned || 0));
          }
        } else {
          const { data: courier } = await supabase
            .from('couriers')
            .select('balance, total_earned')
            .eq('id', currentCourierId)
            .single();
          if (courier) {
            setBalance(Number(courier.balance || 0));
            setTotalEarned(Number(courier.total_earned || 0));
          }
        }

        if (currentCourierId) {
          // Charger transactions
          const { data: txs } = await supabase
            .from('courier_transactions')
            .select('*')
            .eq('courier_id', currentCourierId)
            .order('created_at', { ascending: false })
            .limit(5);
          
          if (txs) setTransactions(txs);

          // Calculer l'impact FHT (somme des donations)
          const { data: fhtData } = await supabase
            .from('fht_donations_buffer')
            .select('amount')
            .eq('user_id', (await supabase.auth.getUser()).data.user?.id);
          
          if (fhtData) {
            const sum = fhtData.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
            setFhtImpact(sum);
          }
        }
      } catch (err) {
        console.error("Erreur de chargement du portefeuille :", err);
      }
    }

    loadWalletData();
  }, [isOpen, realCourierId]);

  const handleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticClick();

    if (!realCourierId) {
      toast.error("Profil coursier non identifié.");
      return;
    }

    const amount = Number(withdrawalAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Veuillez saisir un montant de retrait valide.");
      return;
    }

    if (amount > balance) {
      toast.error("Solde insuffisant pour effectuer ce retrait.");
      triggerHapticWarning();
      return;
    }

    setLoading(true);

    try {
      // 1. Déduire le solde du coursier en base
      const { error: balanceError } = await supabase
        .from('couriers')
        .update({
          balance: balance - amount,
          updated_at: new Date().toISOString()
        })
        .eq('id', realCourierId);

      if (balanceError) throw balanceError;

      // 2. Enregistrer la transaction de retrait
      const { error: txError } = await supabase
        .from('courier_transactions')
        .insert({
          courier_id: realCourierId,
          amount: -amount,
          transaction_type: 'withdrawal',
          status: 'completed',
          details: {
            method: withdrawalMethod === 'wave' ? 'Wave Senegal' : 'Orange Money',
            phone_number: phone,
            msg: "Retrait instantané initié par le livreur"
          }
        });

      if (txError) throw txError;

      triggerHapticSuccess();
      toast.success(`Retrait de ${amount.toLocaleString()} FCFA vers ${withdrawalMethod.toUpperCase()} validé instantanément !`);
      
      setBalance(prev => prev - amount);
      setWithdrawalAmount('');
      setPhone('');
      
      // Recharger l'historique
      const { data: txs } = await supabase
        .from('courier_transactions')
        .select('*')
        .eq('courier_id', realCourierId)
        .order('created_at', { ascending: false })
        .limit(5);
      if (txs) setTransactions(txs);
      
    } catch (err: any) {
      console.error(err);
      triggerHapticWarning();
      toast.error("Impossible de finaliser le retrait. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-md rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_40px_rgba(0,229,255,0.25)] overflow-hidden flex flex-col">
        
        {/* En-tête */}
        <div className="p-4 border-b border-white/10 bg-black/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <Wallet size={18} />
            <h4 className="text-xs font-black uppercase tracking-wider">Mon Portefeuille & Retraits</h4>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Corps */}
        <div className="p-5 space-y-6 overflow-y-auto max-h-[80vh]">
          {/* Cartes de solde */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1 relative overflow-hidden group">
              <div className="absolute right-0 bottom-0 text-white/5 group-hover:scale-110 transition-transform">
                <Wallet size={72} />
              </div>
              <span className="text-[10px] text-slate-400 font-mono">SOLDE RETIRABLE</span>
              <div className="text-xl font-black text-emerald-400 font-mono">
                {balance.toLocaleString()} F
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-[10px] text-slate-400 font-mono">CUMUL DES GAINS</span>
              <div className="text-xl font-black text-white font-mono">
                {totalEarned.toLocaleString()} F
              </div>
            </div>
          </div>

          {/* Jauge d'impact FHT */}
          <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                <Heart size={14} className="text-red-500 fill-red-500" /> Impact Fondation FHT
              </span>
              <span className="text-xs font-mono font-black text-white">{fhtImpact.toLocaleString()} F</span>
            </div>
            
            <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/10">
              <div 
                className="bg-gradient-to-r from-red-500 to-[#00E5FF] h-full rounded-full transition-all duration-1000"
                style={{ width: `${Math.min((fhtImpact / 15000) * 100, 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Vos micro-dons et pourboires solidaires financent des programmes d'apprentissage et d'insertion locale.
            </p>
          </div>

          {/* Formulaire de retrait */}
          <form onSubmit={handleWithdrawal} className="space-y-4 border-t border-white/10 pt-4">
            <h5 className="text-xs font-black uppercase text-white tracking-wider">Demander un retrait instantané</h5>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { triggerHapticClick(); setWithdrawalMethod('wave'); }}
                className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${withdrawalMethod === 'wave' ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF]' : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'}`}
              >
                Wave Sénégal 🌊
              </button>
              <button
                type="button"
                onClick={() => { triggerHapticClick(); setWithdrawalMethod('om'); }}
                className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${withdrawalMethod === 'om' ? 'bg-orange-500/20 border-orange-500/50 text-orange-400' : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'}`}
              >
                Orange Money 🍊
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono">Montant (FCFA)</label>
                <input
                  type="number"
                  required
                  placeholder="Ex: 5000"
                  value={withdrawalAmount}
                  onChange={(e) => setWithdrawalAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono">N° de Téléphone</label>
                <input
                  type="tel"
                  required
                  placeholder="77 000 00 00"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 hover:opacity-95 transition-all cursor-pointer"
            >
              {loading ? 'Traitement...' : 'Débloquer les fonds instantanément'} <ArrowUpRight size={14} />
            </button>
          </form>

          {/* Historique des transactions */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <h5 className="text-xs font-black uppercase text-white tracking-wider">Dernières opérations</h5>
            
            <div className="space-y-2 font-mono text-[10px]">
              {transactions.length === 0 ? (
                <p className="text-slate-500 text-center py-2">Aucune transaction récente.</p>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2">
                      {tx.amount > 0 ? (
                        <ArrowDownLeft size={14} className="text-emerald-400" />
                      ) : (
                        <ArrowUpRight size={14} className="text-red-400" />
                      )}
                      <div>
                        <div className="text-white font-bold capitalize">
                          {tx.transaction_type === 'delivery_fee' ? 'Course payée' : tx.transaction_type === 'tip' ? 'Pourboire FHT' : 'Retrait mobile'}
                        </div>
                        <div className="text-[9px] text-slate-500">{new Date(tx.created_at).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <span className={`font-bold ${tx.amount > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} F
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
