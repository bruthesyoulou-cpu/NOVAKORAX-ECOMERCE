'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { History, ArrowUpRight, ArrowDownLeft, ShieldCheck, Search, Filter, Download } from 'lucide-react';

type TransactionsTabProps = {
  isDarkMode: boolean;
};

type Transaction = {
  id: string;
  reference: string;
  clientOrStore: string;
  type: 'Vente' | 'Commission' | 'Abonnement' | 'Versement';
  amount: number;
  status: 'Validé' | 'En attente' | 'Sécurisé';
  date: string;
};

export default function TransactionsTab({ isDarkMode }: TransactionsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('tous');

  const transactions: Transaction[] = [
    { id: '1', reference: 'TX-2026-001', clientOrStore: 'Boutique Urban Dakar', type: 'Vente', amount: 65000, status: 'Validé', date: '25 Juil 2026' },
    { id: '2', reference: 'COM-2026-002', clientOrStore: 'IA Market (Commission 7%)', type: 'Commission', amount: 4550, status: 'Sécurisé', date: '25 Juil 2026' },
    { id: '3', reference: 'SUB-2026-003', clientOrStore: 'Abonnement Pro / Business', type: 'Abonnement', amount: 35000, status: 'Validé', date: '01 Juil 2026' },
    { id: '4', reference: 'PAY-2026-004', clientOrStore: 'Versement Bancaire Partenaire', type: 'Versement', amount: 450000, status: 'Validé', date: '20 Juin 2026' },
  ];

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.reference.toLowerCase().includes(searchTerm.toLowerCase()) || tx.clientOrStore.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'tous' || tx.type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <History size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">
              Journal des Transactions & Recettes
            </h3>
            <p className="text-xs text-slate-400">
              Historique détaillé supervisé et certifié par l'IA Master Heaven Terrence.
            </p>
          </div>
        </div>

        <button 
          onClick={() => toast.success("📥 Export CSV des transactions réussi.")}
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-2 border border-white/10"
        >
          <Download size={14} /> Exporter l'Historique
        </button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="p-4 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white/5 border border-white/10 w-full sm:w-80">
          <Search size={16} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Rechercher une référence..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-xs text-white focus:outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          {['tous', 'vente', 'commission', 'abonnement', 'versement'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterType === type ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Tableau des transactions */}
      <div className="rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[10px] font-mono text-slate-400 uppercase tracking-widest bg-white/5">
                <th className="p-4">Référence</th>
                <th className="p-4">Intitulé / Tiers</th>
                <th className="p-4">Type</th>
                <th className="p-4">Montant</th>
                <th className="p-4">Statut IA</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono font-bold text-[#00E5FF]">{tx.reference}</td>
                  <td className="p-4 text-white font-medium">{tx.clientOrStore}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/10 text-slate-300">
                      {tx.type}
                    </span>
                  </td>
                  <td className="p-4 font-mono font-black text-[#FF7A00]">{tx.amount.toLocaleString()} FCFA</td>
                  <td className="p-4">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                      <ShieldCheck size={14} /> {tx.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400 text-[11px] font-mono">{tx.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}