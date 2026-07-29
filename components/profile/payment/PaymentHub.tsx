'use client';

import { useState } from 'react';
import SubscriptionsTab from './SubscriptionsTab';
import PaymentMethodsTab from './PaymentMethodsTab';
import PaymentAnalyticsAI from './PaymentAnalyticsAI';
import TransactionsTab from './TransactionsTab';
import FidelityRewardsTab from './FidelityRewardsTab';
import { Crown, CreditCard, BarChart3, History, Award } from 'lucide-react';

type PaymentHubProps = {
  isDarkMode: boolean;
};

export default function PaymentHub({ isDarkMode }: PaymentHubProps) {
  const [activeTab, setActiveTab] = useState<'subscriptions' | 'methods' | 'analytics' | 'transactions' | 'fidelity'>('subscriptions');

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      
      {/* Barre de navigation des onglets de paiement */}
      <div className="flex flex-wrap p-1.5 rounded-2xl bg-black/40 border border-white/10 gap-1">
        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'subscriptions' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Crown size={13} /> Abonnements
        </button>

        <button
          onClick={() => setActiveTab('methods')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'methods' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <CreditCard size={13} /> Paiements
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'analytics' ? 'bg-cyan-400 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 size={13} /> Analytics IA
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'transactions' ? 'bg-amber-400 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <History size={13} /> Transactions
        </button>

        <button
          onClick={() => setActiveTab('fidelity')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'fidelity' ? 'bg-purple-400 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Award size={13} /> Fidélité
        </button>
      </div>

      {/* Affichage du composant actif */}
      <div className="pt-2">
        {activeTab === 'subscriptions' && <SubscriptionsTab isDarkMode={isDarkMode} />}
        {activeTab === 'methods' && <PaymentMethodsTab isDarkMode={isDarkMode} />}
        {activeTab === 'analytics' && <PaymentAnalyticsAI isDarkMode={isDarkMode} />}
        {activeTab === 'transactions' && <TransactionsTab isDarkMode={isDarkMode} />}
        {activeTab === 'fidelity' && <FidelityRewardsTab isDarkMode={isDarkMode} />}
      </div>

    </div>
  );
}