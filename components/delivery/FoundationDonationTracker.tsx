'use client';

import { HeartHandshake, ShieldCheck, Coins } from 'lucide-react';

type FoundationDonationTrackerProps = {
  isDarkMode: boolean;
  totalDonationsCount?: number;
};

export default function FoundationDonationTracker({ isDarkMode, totalDonationsCount = 148 }: FoundationDonationTrackerProps) {
  const donationAmountPerDelivery = 100; // FCFA
  const totalAmountCollected = totalDonationsCount * donationAmountPerDelivery;

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-rose-500/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <HeartHandshake size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Impact Solidaire • Fondation FHT</h4>
            <p className="text-[11px] text-slate-400">Suivi en temps réel des micro-dons liés aux livraisons</p>
          </div>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
          <Coins size={14} /> {totalAmountCollected.toLocaleString()} FCFA récoltés
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Livraisons Solidaires</span>
          <p className="text-xl font-black text-white">{totalDonationsCount} courses</p>
          <p className="text-[10px] text-rose-400 font-mono">100% reversés à la FHT</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Fonds Global FHT</span>
          <p className="text-xl font-black text-rose-400">{totalAmountCollected.toLocaleString()} FCFA</p>
          <p className="text-[10px] text-rose-300 font-mono">Objectif mensuel en cours</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Statut de Partenariat</span>
          <p className="text-xl font-black text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck size={18} /> Actif 🟢
          </p>
          <p className="text-[10px] text-emerald-300 font-mono">Vérifié par IA Master</p>
        </div>
      </div>
    </div>
  );
}