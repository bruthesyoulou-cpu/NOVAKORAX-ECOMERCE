'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Trophy, PlusCircle, Crown, Gift, Trash2, Star, ShieldCheck, Sparkles } from 'lucide-react';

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
  const [activeSubTab, setActiveSubTab] = useState<'gamification' | 'launchpad'>('gamification');

  // Données Gamification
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

  // Données Launchpad 3D
  const [prototypes, setPrototypes] = useState([
    {
      id: 'proto-1',
      title: "Veste Holographique 'Nebula X'",
      arModelUrl: 'https://novakorax.com/models/nebula-x.glb',
      target: 50,
      currentPreorders: 38,
      karmaVotes: 420,
      price: 52000,
      status: 'En cours de financement (76%)'
    },
    {
      id: 'proto-2',
      title: "Sneakers Streetwear Bio-Matrix",
      arModelUrl: 'https://novakorax.com/models/bio-matrix.glb',
      target: 100,
      currentPreorders: 84,
      karmaVotes: 890,
      price: 65000,
      status: 'Financé à 84% - Production imminente'
    }
  ]);
  const [newProtoTitle, setNewProtoTitle] = useState('');
  const [newProtoTarget, setNewProtoTarget] = useState('50');
  const [newProtoPrice, setNewProtoPrice] = useState('45000');
  const [newProtoModelUrl, setNewProtoModelUrl] = useState('');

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

  const handleAddPrototype = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProtoTitle || !newProtoTarget || !newProtoPrice) {
      toast.error("Veuillez remplir le titre, l'objectif et le prix du prototype !");
      return;
    }

    const newP = {
      id: Date.now().toString(),
      title: newProtoTitle,
      arModelUrl: newProtoModelUrl || 'https://novakorax.com/models/default.glb',
      target: parseInt(newProtoTarget) || 50,
      currentPreorders: 0,
      karmaVotes: 0,
      price: Number(newProtoPrice) || 45000,
      status: 'En phase de vote Karma'
    };

    setPrototypes([newP, ...prototypes]);
    setNewProtoTitle('');
    setNewProtoTarget('50');
    setNewProtoPrice('45000');
    setNewProtoModelUrl('');
    toast.success(`🔮 Prototype 3D "${newP.title}" mis en ligne sur le Launchpad !`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#071630] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête Admin Gamification & Launchpad */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/20 to-[#FF7A00]/20 text-amber-400 border border-amber-500/30">
            <Trophy size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider">Fondation FHT – Gamification & Launchpad 3D</h3>
            <p className="text-xs text-slate-400">Gérez les classements donateurs, la boutique XP et les prototypes streetwear 3D soumis aux votes Karma.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('gamification')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'gamification' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            🏆 Classement & XP
          </button>
          <button
            onClick={() => setActiveSubTab('launchpad')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'launchpad' ? 'bg-gradient-to-r from-purple-500 to-[#00E5FF] text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            🔮 Launchpad 3D & Karma
          </button>
        </div>
      </div>

      {activeSubTab === 'launchpad' ? (
        /* Innovation 3 Admin : Gestion du Launchpad 3D et Précommandes */
        <div className="space-y-6 animate-fadeIn">
          <form onSubmit={handleAddPrototype} className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-2">
              <Crown size={16} /> Publier un Nouveau Prototype 3D (Launchpad)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <input 
                type="text"
                placeholder="Titre du prototype..."
                value={newProtoTitle}
                onChange={(e) => setNewProtoTitle(e.target.value)}
                className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400"
              />
              <input 
                type="number"
                placeholder="Objectif Précommandes (ex: 50)"
                value={newProtoTarget}
                onChange={(e) => setNewProtoTarget(e.target.value)}
                className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400 font-mono"
              />
              <input 
                type="number"
                placeholder="Prix unitaire (FCFA)"
                value={newProtoPrice}
                onChange={(e) => setNewProtoPrice(e.target.value)}
                className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400 font-mono"
              />
              <input 
                type="text"
                placeholder="URL Modèle 3D / AR (.glb)"
                value={newProtoModelUrl}
                onChange={(e) => setNewProtoModelUrl(e.target.value)}
                className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400 font-mono text-[11px]"
              />
            </div>

            <button 
              type="submit"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-md flex items-center gap-2"
            >
              <PlusCircle size={16} /> Mettre en Ligne sur le Launchpad
            </button>
          </form>

          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">Prototypes Actifs & Votes Karma ({prototypes.length})</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prototypes.map(p => (
                <div key={p.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 hover:border-purple-500/40 transition-all space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="text-sm font-bold text-white">{p.title}</h5>
                      <span className="text-[10px] font-mono text-purple-400 block">{p.status}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#00E5FF]">{p.karmaVotes} Karma Votes</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Précommandes : {p.currentPreorders} / {p.target}</span>
                      <span>{Math.round((p.currentPreorders / p.target) * 100)}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full" style={{ width: `${Math.min(100, (p.currentPreorders / p.target) * 100)}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                    <span className="font-mono text-white font-bold">{p.price.toLocaleString()} FCFA</span>
                    <span className="text-[10px] font-mono text-slate-400 truncate max-w-[150px]">{p.arModelUrl}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Vue Gamification Standard */
        <div className="space-y-8 animate-fadeIn">
          {/* SECTION 1 : Ajout d'un Donateur au Classement */}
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
      )}

    </div>
  );
}