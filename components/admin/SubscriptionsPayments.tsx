'use client';

import { toast } from 'sonner';
import { CreditCard, DollarSign, ShieldCheck } from 'lucide-react';

type SubscriptionsPaymentsProps = {
  isDarkMode: boolean;
};

export default function SubscriptionsPayments({ isDarkMode }: SubscriptionsPaymentsProps) {
  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
    }`}>
      <div className="border-b border-white/10 pb-4">
        <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <CreditCard size={20} /> Souscriptions & Paiements
        </h3>
        <p className="text-xs text-slate-400 mt-1">Gestion des abonnements marchands et des passerelles financières.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <p className="text-[10px] uppercase font-bold text-slate-400">Revenus Mensuels</p>
          <h4 className="text-2xl font-black text-[#00E5FF] font-mono">4,850,000 FCFA</h4>
          <p className="text-[10px] text-emerald-400">+12% par rapport au mois dernier</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <p className="text-[10px] uppercase font-bold text-slate-400">Abonnements Actifs</p>
          <h4 className="text-2xl font-black text-[#FF7A00] font-mono">38 Vendeurs</h4>
          <p className="text-[10px] text-slate-400">Formule Pro & Enterprise</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-2">
          <p className="text-[10px] uppercase font-bold text-slate-400">Passerelle Active</p>
          <h4 className="text-xl font-black text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck size={18} /> Stripe / Mobile Money
          </h4>
          <p className="text-[10px] text-emerald-400">Sécurisé & Connecté</p>
        </div>
      </div>
    </div>
  );
}