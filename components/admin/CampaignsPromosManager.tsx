'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Tag, Plus, Trash2, Sparkles, Percent, Calendar, ShieldCheck } from 'lucide-react';
import { securityService } from '@/components/admin/ai-master/aiMasterSecurityService';

type CampaignsPromosManagerProps = {
  isDarkMode: boolean;
};

type PromoCampaign = {
  id: string;
  code: string;
  discount: number;
  expiryDate: string;
  status: 'Actif' | 'Expiré';
};

export default function CampaignsPromosManager({ isDarkMode }: CampaignsPromosManagerProps) {
  const [campaigns, setCampaigns] = useState<PromoCampaign[]>([
    { id: '1', code: 'NOVAKORAX2026', discount: 20, expiryDate: '2026-12-31', status: 'Actif' },
    { id: '2', code: 'FHTVIP50', discount: 50, expiryDate: '2026-08-15', status: 'Actif' }
  ]);

  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState<number>(15);
  const [expiryDate, setExpiryDate] = useState('');

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || discount <= 0) {
      toast.error("Veuillez renseigner un code promo et un pourcentage valide !");
      return;
    }

    const newPromo: PromoCampaign = {
      id: Date.now().toString(),
      code: code.toUpperCase(),
      discount,
      expiryDate: expiryDate || '2026-12-31',
      status: 'Actif'
    };

    setCampaigns([newPromo, ...campaigns]);
    securityService.logAction(`Création de la campagne promo : ${newPromo.code} (${discount}%)`, 'Admin Principal', 'INFO');
    
    setCode('');
    setDiscount(15);
    setExpiryDate('');
    toast.success(`🎉 Campagne promo "${newPromo.code}" générée et synchronisée avec le Market !`);
  };

  const handleDelete = (id: string, promoCode: string) => {
    securityService.logAction(`Suppression de la campagne promo : ${promoCode}`, 'Admin Principal', 'WARNING');
    setCampaigns(campaigns.filter(c => c.id !== id));
    toast.info("Campagne promotionnelle retirée.");
  };

  return (
    <div className={`p-4 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 sm:space-y-8 transition-colors duration-500 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Tag size={28} />
          </div>
          <div>
            <h3 className="text-base sm:text-xl font-black uppercase tracking-wider">Gestion des Campagnes & Promos</h3>
            <p className="text-xs text-slate-400">Générez des réductions dynamiques et suivez l'impact sur le Market.</p>
          </div>
        </div>
        <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs font-mono font-bold uppercase tracking-wider text-[#00E5FF]">
          Campagnes Actives : <span className="text-white">{campaigns.length}</span>
        </div>
      </div>

      {/* Formulaire de création */}
      <form onSubmit={handleCreatePromo} className="p-4 sm:p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
        <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <Plus size={16} /> Créer un Code Promo Exclusif
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400">Code Promo</label>
            <input 
              type="text" 
              placeholder="Ex: SUMMER2026" 
              value={code} 
              onChange={(e) => setCode(e.target.value)} 
              className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white uppercase outline-none focus:border-[#00E5FF]" 
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400">Réduction (%)</label>
            <input 
              type="number" 
              placeholder="20" 
              value={discount || ''} 
              onChange={(e) => setDiscount(Number(e.target.value))} 
              className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" 
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400">Date d'expiration</label>
            <input 
              type="date" 
              value={expiryDate} 
              onChange={(e) => setExpiryDate(e.target.value)} 
              className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" 
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md"
        >
          Lancer la Campagne Promo
        </button>
      </form>

      {/* Liste des campagnes existantes */}
      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Campagnes en Cours ({campaigns.length})</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {campaigns.map((c) => (
            <div key={c.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-black bg-[#00E5FF]/20 text-cyan-300 border border-[#00E5FF]/30">{c.code}</span>
                  <span className="text-xs font-bold text-emerald-400">-{c.discount}%</span>
                </div>
                <p className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                  <Calendar size={12} /> Expire le : {c.expiryDate}
                </p>
              </div>
              <button 
                onClick={() => handleDelete(c.id, c.code)} 
                className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                title="Supprimer la campagne"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}