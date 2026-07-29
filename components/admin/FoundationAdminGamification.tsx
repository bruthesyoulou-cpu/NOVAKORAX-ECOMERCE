'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Trophy, PlusCircle, Crown, Gift, Trash2, Star, ShieldCheck } from 'lucide-react';

type FoundationAdminGamificationProps = {
  isDarkMode: boolean;
};

type AdminTopDonor = {
  id: string;
  rank: number;
  name: string;
  amount: string;
  badge: string;
  xp: number;
};

type AdminRewardItem = {
  id: string;
  title: string;
  costXP: number;
  category: string;
};

export default function FoundationAdminGamification({ isDarkMode }: FoundationAdminGamificationProps) {
  const [donors, setDonors] = useState<AdminTopDonor[]>([
    { id: '1', rank: 1, name: 'Malonga Y. (Ambassadeur)', amount: '250,000 FCFA', badge: 'Diamant FHT 💎', xp: 3400 },
    { id: '2', rank: 2, name: 'Dominique K.', amount: '180,000 FCFA', badge: 'Or Solidaire 🥇', xp: 2500 },
    { id: '3', rank: 3, name: 'Soutien Anonyme #77', amount: '95,000 FCFA', badge: 'Argent Actif 🥈', xp: 1400 },
  ]);

  const [rewards, setRewards] = useState<AdminRewardItem[]>([
    { id: '1', title: 'Badge Exclusif "Fondateur FHT" sur le Profil', costXP: 500, category: 'Personnalisation' },
    { id: '2', title: 'Accès VIP au Gala Annuel de la Fondation', costXP: 1000, category: 'Événement' },
    { id: '3', title: 'Goodie Novakorax / FHT Offert (Casquette ou T-shirt)', costXP: 2000, category: 'Merchandise' },
  ]);

  const [newDonorName, setNewDonorName] = useState('');
  const [newDonorAmount, setNewDonorAmount] = useState('');
  const [newDonorBadge, setNewDonorBadge] = useState('');
  const [newDonorXP, setNewDonorXP] = useState('');

  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardCost, setNewRewardCost] = useState('');
  const [newRewardCategory, setNewRewardCategory] = useState('');

  const handleAddDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDonorName || !newDonorAmount || !newDonorBadge) {
      toast.error("Veuillez remplir les champs principaux du donateur !");
      return;
    }

    const newDonor: AdminTopDonor = {
      id: Date.now().toString(),
      rank: donors.length + 1,
      name: newDonorName,
      amount: newDonorAmount,
      badge: newDonorBadge,
      xp: parseInt(newDonorXP) || 1000,
    };

    setDonors([...donors, newDonor]);
    setNewDonorName('');
    setNewDonorAmount('');
    setNewDonorBadge('');
    setNewDonorXP('');
    toast.success("🏆 Donateur ajouté au classement FHT !");
  };

  const handleAddReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRewardTitle || !newRewardCost) {
      toast.error("Veuillez remplir le titre et le coût en XP !");
      return;
    }

    const newReward: AdminRewardItem = {
      id: Date.now().toString(),
      title: newRewardTitle,
      costXP: parseInt(newRewardCost) || 500,
      category: newRewardCategory || 'Général',
    };

    setRewards([...rewards, newReward]);
    setNewRewardTitle('');
    setNewRewardCost('');
    setNewRewardCategory('');
    toast.success("🎁 Nouvelle récompense ajoutée à la boutique !");
  };

  const handleDeleteDonor = (id: string) => {
    setDonors(donors.filter(d => d.id !== id));
    toast.info("Donateur retiré du classement.");
  };

  const handleDeleteReward = (id: string) => {
    setRewards(rewards.filter(r => r.id !== id));
    toast.info("Récompense supprimée de la boutique.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#071630] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête Admin Gamification */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-amber-500/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Trophy size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Administration Gamification & Classement FHT</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] uppercase border border-[#FF7A00]/30">
                Mode Admin Master 🔐
              </span>
            </div>
            <p className="text-xs text-slate-400">Pilotez le classement des donateurs et configurez les récompenses en XP de la fondation.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-amber-400 bg-amber-500/10 px-3.5 py-2 rounded-xl border border-amber-500/30">
          <Star size={14} className="fill-amber-400 animate-pulse" /> Module Actif
        </div>
      </div>

      {/* SECTION 1 : Ajout d'un Donateur au Classement */}
      <div className="space-y-6">
        <form onSubmit={handleAddDonor} className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
            <PlusCircle size={16} /> Ajouter un Donateur au Panthéon
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input 
              type="text"
              placeholder="Nom / Pseudo..."
              value={newDonorName}
              onChange={(e) => setNewDonorName(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#FF7A00]"
            />
            <input 
              type="text"
              placeholder="Montant (ex: 50,000 FCFA)..."
              value={newDonorAmount}
              onChange={(e) => setNewDonorAmount(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#FF7A00]"
            />
            <input 
              type="text"
              placeholder="Badge (ex: Diamant 💎)..."
              value={newDonorBadge}
              onChange={(e) => setNewDonorBadge(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#FF7A00]"
            />
            <input 
              type="number"
              placeholder="XP gagnés (ex: 1500)..."
              value={newDonorXP}
              onChange={(e) => setNewDonorXP(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#FF7A00]"
            />
          </div>

          <button 
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-[0_0_15px_rgba(255,122,0,0.3)] flex items-center gap-2"
          >
            <Crown size={16} /> Enregistrer au Panthéon
          </button>
        </form>

        {/* Liste des Donateurs Administrés */}
        <div className="space-y-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Classement Actuel ({donors.length} Donateurs)</h4>
          <div className="grid grid-cols-1 gap-3">
            {donors.map((donor, idx) => (
              <div key={donor.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/30 text-[#FF7A00] font-black text-xs flex items-center justify-center font-mono">
                    #{idx + 1}
                  </span>
                  <div>
                    <h5 className="text-xs font-bold text-white">{donor.name}</h5>
                    <span className="text-[10px] text-[#FF7A00] font-mono">{donor.badge} • {donor.xp} XP</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-emerald-400 font-mono">{donor.amount}</span>
                  <button 
                    onClick={() => handleDeleteDonor(donor.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-all"
                    title="Supprimer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 2 : Gestion des Récompenses / Boutique */}
      <div className="space-y-6 pt-4 border-t border-white/10">
        <form onSubmit={handleAddReward} className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <PlusCircle size={16} /> Ajouter une Récompense à la Boutique
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input 
              type="text"
              placeholder="Titre de la récompense..."
              value={newRewardTitle}
              onChange={(e) => setNewRewardTitle(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-amber-400"
            />
            <input 
              type="number"
              placeholder="Coût en XP (ex: 800)..."
              value={newRewardCost}
              onChange={(e) => setNewRewardCost(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-amber-400"
            />
            <input 
              type="text"
              placeholder="Catégorie (ex: Merchandise)..."
              value={newRewardCategory}
              onChange={(e) => setNewRewardCategory(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <button 
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.3)] flex items-center gap-2"
          >
            <Gift size={16} /> Créer la Récompense
          </button>
        </form>

        {/* Liste des Récompenses Administrées */}
        <div className="space-y-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Boutique Active ({rewards.length} Avantages)</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {rewards.map((reward) => (
              <div key={reward.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-block">
                    {reward.category}
                  </span>
                  <h5 className="text-xs font-bold text-white leading-snug">{reward.title}</h5>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <span className="text-xs font-mono font-bold text-amber-400">{reward.costXP} XP</span>
                  <button 
                    onClick={() => handleDeleteReward(reward.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-all"
                    title="Supprimer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}