'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CreditCard, ArrowUpRight, Award, CheckCircle2, Download } from 'lucide-react';

type TransactionHistoryProps = {
  isDarkMode: boolean;
};

export default function TransactionHistory({ isDarkMode }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState([
    { id: 'TRX-9081', item: 'Abonnement Vendeur Pro (1 Mois)', amount: '15,000 XOF', status: 'Réussi', date: '24 Juil 2026', points: '+150 pts' },
    { id: 'TRX-8542', item: 'Achat Hoodie Novakorax Édition Limitée', amount: '25,000 XOF', status: 'Réussi', date: '12 Juin 2026', points: '+250 pts' },
    { id: 'TRX-7920', item: 'Pack Boost Visibilité Boutique', amount: '10,000 XOF', status: 'Réussi', date: '01 Mai 2026', points: '+100 pts' },
  ]);

  const handleDownloadInvoice = (id: string) => {
    toast.success(`Téléchargement de la facture ${id} en cours...`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <CreditCard size={20} /> Historique des Transactions & Paiements
          </h3>
          <p className="text-xs text-slate-400 mt-1">Suivi de vos achats, abonnements et cumul de points de fidélité.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
          <Award size={14} /> 500 Points Fidélité
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/10 text-slate-400 uppercase font-mono text-[10px]">
              <th className="py-3 px-4">ID Transaction</th>
              <th className="py-3 px-4">Désignation</th>
              <th className="py-3 px-4">Montant</th>
              <th className="py-3 px-4">Fidélité</th>
              <th className="py-3 px-4">Statut</th>
              <th className="py-3 px-4 text-right">Facture</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {transactions.map((trx) => (
              <tr key={trx.id} className="hover:bg-white/5 transition-colors">
                <td className="py-4 px-4 font-mono font-bold text-[#00E5FF]">{trx.id}</td>
                <td className="py-4 px-4 font-medium">{trx.item}</td>
                <td className="py-4 px-4 font-mono">{trx.amount}</td>
                <td className="py-4 px-4 font-mono text-amber-400">{trx.points}</td>
                <td className="py-4 px-4">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 w-max">
                    <CheckCircle2 size={12} /> {trx.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => handleDownloadInvoice(trx.id)}
                    className="px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Download size={12} /> Facture
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}