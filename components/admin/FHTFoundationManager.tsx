'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, Plus, Trash2, Calendar, ShieldCheck, Users, Gift, DollarSign } from 'lucide-react';
import { securityService } from '@/components/admin/ai-master/aiMasterSecurityService';

type FHTFoundationManagerProps = {
  isDarkMode: boolean;
};

type FHTCampaign = {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  startDate: string;
  endDate: string;
  status: 'En cours' | 'Clôturée';
};

export default function FHTFoundationManager({ isDarkMode }: FHTFoundationManagerProps) {
  const [campaigns, setCampaigns] = useState<FHTCampaign[]>([
    { 
      id: 'fht-1', 
      title: 'Campagne Humanitaire Été 2026 (Vivres & Vêtements)', 
      targetAmount: 2500000, 
      currentAmount: 1850000, 
      startDate: '2026-06-12', 
      endDate: '2026-07-11', 
      status: 'En cours' 
    }
  ]);

  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState<number>(1000000);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Subtab navigation
  const [activeTab, setActiveTab] = useState<'campaigns' | 'launchpad'>('campaigns');

  // Launchpad 3D Prototypes
  const [prototypesList, setPrototypesList] = useState([
    { id: 'proto-1', title: "Veste Holographique 'Nebula X'", arModelUrl: "https://novakorax.io/ar/nebula-x.glb", preorderTarget: 50, preordersCount: 38, karmaVotes: 420 },
    { id: 'proto-2', title: "Sneakers Streetwear Bio-Matrix", arModelUrl: "https://novakorax.io/ar/bio-matrix.glb", preorderTarget: 100, preordersCount: 84, karmaVotes: 890 }
  ]);
  const [protoTitle, setProtoTitle] = useState('');
  const [protoArUrl, setProtoArUrl] = useState('');
  const [protoTarget, setProtoTarget] = useState(50);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || targetAmount <= 0) {
      toast.error("Veuillez renseigner un titre et un objectif de collecte valide !");
      return;
    }

    const newCampaign: FHTCampaign = {
      id: Date.now().toString(),
      title,
      targetAmount,
      currentAmount: 0,
      startDate: startDate || '2026-06-12',
      endDate: endDate || '2026-07-11',
      status: 'En cours'
    };

    setCampaigns([newCampaign, ...campaigns]);
    securityService.logAction(`Création de la campagne FHT : ${title}`, 'Admin Principal', 'INFO');

    setTitle('');
    setTargetAmount(1000000);
    setStartDate('');
    setEndDate('');
    toast.success("🤝 Nouvelle campagne humanitaire FHT lancée et synchronisée !");
  };

  const handleDelete = (id: string, campaignTitle: string) => {
    securityService.logAction(`Suppression de la campagne FHT : ${campaignTitle}`, 'Admin Principal', 'WARNING');
    setCampaigns(campaigns.filter(c => c.id !== id));
    toast.info("Campagne FHT retirée du registre.");
  };

  const handleTriggerAllocation = () => {
    securityService.logAction("Déclenchement du reversement automatique de 10% des ventes vers la FHT", 'Admin Principal', 'INFO');
    toast.success("✨ Redevance de 10% des ventes de la boutique officielle reversée avec succès au fonds FHT !");
  };

  return (
    <div className={`p-4 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 sm:space-y-8 transition-colors duration-500 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-500/25 to-rose-500/25 text-purple-400 border border-purple-500/40">
            <Heart size={28} className="fill-current text-rose-400" />
          </div>
          <div>
            <h3 className="text-base sm:text-xl font-black uppercase tracking-wider">Heaven Terrence Foundation (FHT)</h3>
            <p className="text-xs text-slate-400">Gestion des actions humanitaires, collectes et reversements automatiques.</p>
          </div>
        </div>

        <button 
          onClick={handleTriggerAllocation}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-rose-500 text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg hover:opacity-95"
        >
          🤝 Reverser 10% des Ventes Boutique
        </button>
      </div>

      {/* Onglets internes */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'campaigns', label: 'Campagnes Humanitaires' },
          { id: 'launchpad', label: 'Launchpad 3D & Votes' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id 
                ? 'bg-purple-500 text-white font-black shadow-[0_0_15px_rgba(168,85,247,0.4)] border border-purple-400/40' 
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          {/* Formulaire de création de campagne */}
          <form onSubmit={handleCreateCampaign} className="p-4 sm:p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-purple-300 flex items-center gap-2">
              <Plus size={16} /> Lancer une Campagne Humanitaire FHT
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[10px] uppercase font-bold text-slate-400">Titre de la campagne</label>
                <input 
                  type="text" 
                  placeholder="Ex: Distribution de kits scolaires..." 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Objectif (FCFA)</label>
                <input 
                  type="number" 
                  value={targetAmount || ''} 
                  onChange={(e) => setTargetAmount(Number(e.target.value))} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" 
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Début</label>
                  <input 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)} 
                    className="w-full px-2 py-2.5 rounded-xl bg-black/50 border border-white/10 text-[11px] text-white outline-none" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Fin</label>
                  <input 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)} 
                    className="w-full px-2 py-2.5 rounded-xl bg-black/50 border border-white/10 text-[11px] text-white outline-none" 
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-md"
            >
              Créer la Campagne FHT
            </button>
          </form>

          {/* Liste des campagnes FHT */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Campagnes FHT Actives ({campaigns.length})</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h5 className="text-xs font-bold text-white">{c.title}</h5>
                      <p className="text-[10px] text-slate-400 font-mono">Période : {c.startDate} au {c.endDate}</p>
                    </div>
                    <button 
                      onClick={() => handleDelete(c.id, c.title)} 
                      className="p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-cyan-400">Collecté : {c.currentAmount.toLocaleString()} FCFA</span>
                      <span className="text-slate-400">Objectif : {c.targetAmount.toLocaleString()} FCFA</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-500 to-[#00E5FF]" 
                        style={{ width: `${Math.min(100, (c.currentAmount / c.targetAmount) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'launchpad' && (
        <div className="space-y-6 animate-fadeIn">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (!protoTitle || !protoArUrl) {
                toast.error("Veuillez renseigner un titre et un URL de modèle 3D !");
                return;
              }
              const newProto = {
                id: 'proto-' + Date.now(),
                title: protoTitle,
                arModelUrl: protoArUrl,
                preorderTarget: protoTarget,
                preordersCount: 0,
                karmaVotes: 0
              };
              setPrototypesList([newProto, ...prototypesList]);
              toast.success(`🔮 Prototype "${protoTitle}" ajouté au Launchpad 3D !`);
              securityService.logAction(`Ajout prototype Launchpad 3D : ${protoTitle}`, 'Admin Principal', 'INFO');
              setProtoTitle('');
              setProtoArUrl('');
              setProtoTarget(50);
            }} 
            className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4"
          >
            <h4 className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-2">
              🔮 Enregistrer un Prototype 3D (Launchpad)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Titre du Prototype</label>
                <input 
                  type="text" 
                  placeholder="Ex: Hoodie Nebula..." 
                  value={protoTitle} 
                  onChange={(e) => setProtoTitle(e.target.value)} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">URL Modèle 3D AR (.glb)</label>
                <input 
                  type="text" 
                  placeholder="https://..." 
                  value={protoArUrl} 
                  onChange={(e) => setProtoArUrl(e.target.value)} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Objectif Précommandes</label>
                <input 
                  type="number" 
                  value={protoTarget} 
                  onChange={(e) => setProtoTarget(Number(e.target.value))} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400" 
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-md"
            >
              Enregistrer le Prototype
            </button>
          </form>

          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Prototypes Actifs ({prototypesList.length})</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prototypesList.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="text-xs font-bold text-white">{p.title}</h5>
                      <span className="text-[9px] font-mono text-slate-400 block truncate max-w-xs">{p.arModelUrl}</span>
                    </div>
                    <button 
                      onClick={() => {
                        setPrototypesList(prototypesList.filter(item => item.id !== p.id));
                        toast.info("Prototype retiré.");
                      }}
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                    <div className="p-2 rounded-xl bg-white/5 text-purple-300">
                      <span>Votes Karma :</span> <strong className="text-white">{p.karmaVotes}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-white/5 text-cyan-300">
                      <span>Précommandes :</span> <strong className="text-white">{p.preordersCount} / {p.preorderTarget}</strong>
                    </div>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-400" style={{ width: `${Math.min(100, (p.preordersCount / p.preorderTarget) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}