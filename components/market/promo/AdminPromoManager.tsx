'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Tag, Trash2, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';

type AdminPromoManagerProps = {
  isDarkMode: boolean;
};

export default function AdminPromoManager({ isDarkMode }: AdminPromoManagerProps) {
  const [campaigns, setCampaigns] = useState([
    { id: 1, name: 'BLACKFRIDAY2026', discount: '-20% Global', period: 'Nov 2026', status: 'Actif' },
    { id: 2, name: 'RAMADAN10', discount: '-10% Sélection', period: 'Mars - Avril', status: 'Actif' },
    { id: 3, name: 'SUMMER2026', discount: '-5% + Livraison Gratuite', period: 'Juin - Juillet', status: 'Planifié' },
  ]);

  const handleDeleteCampaign = (id: number, name: string) => {
    setCampaigns(prev => prev.filter(c => c.id !== id));
    toast.success(`🗑️ Campagne admin "${name}" supprimée du système.`);
  };

  const handleToggleStatus = (id: number) => {
    setCampaigns(prev => prev.map(c => {
      if (c.id === id) {
        const nextStatus = c.status === 'Actif' ? 'Suspendu' : 'Actif';
        toast.info(`Statut de la campagne "${c.name}" mis à jour : ${nextStatus}`);
        return { ...c, status: nextStatus };
      }
      return c;
    }));
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-950'
    }`}>
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Gestionnaire Admin des Campagnes Promo</h4>
            <p className="text-[11px] text-slate-400">Contrôle global & validation des codes saisonniers</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] uppercase">
          Admin Sécurisé 🔒
        </span>
      </div>

      <div className="space-y-3">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300">Campagnes Actives & Saisonnières</h5>

        <div className="space-y-2.5">
          {campaigns.map((camp) => (
            <div key={camp.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-between gap-4 font-mono">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[#00E5FF]">{camp.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                    camp.status === 'Actif' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {camp.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">{camp.discount} • <Calendar size={11} className="inline mr-1" /> {camp.period}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleStatus(camp.id)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer transition-all"
                >
                  Basculer Statut
                </button>
                <button
                  onClick={() => handleDeleteCampaign(camp.id, camp.name)}
                  className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer transition-all"
                  title="Supprimer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}