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

  // Subtab navigation
  const [activeTab, setActiveTab] = useState<'promos' | 'group_buy' | 'raffles'>('promos');

  // Achat Groupé settings
  const [groupSizeThreshold, setGroupSizeThreshold] = useState(5);
  const [groupDiscountRate, setGroupDiscountRate] = useState(15);
  const [doubleDonationFht, setDoubleDonationFht] = useState(true);

  // Raffle drop settings
  const [rafflesList, setRafflesList] = useState([
    { id: 'raf-1', productName: 'Hoodie Oversize Cyberpunk Cyan', totalTickets: 100, minKoraxScore: 620, status: 'Actif' }
  ]);
  const [raffleProduct, setRaffleProduct] = useState('Hoodie Oversize Cyberpunk Cyan');
  const [raffleTickets, setRaffleTickets] = useState(100);
  const [raffleMinScore, setRaffleMinScore] = useState(600);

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

      {/* Onglets internes */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'promos', label: 'Codes Promos' },
          { id: 'group_buy', label: 'Achat Groupé' },
          { id: 'raffles', label: 'Tirages au Sort (Raffles)' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id 
                ? 'bg-[#00E5FF] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.4)] border border-[#00E5FF]/40' 
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'promos' && (
        <div className="space-y-6">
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
      )}

      {activeTab === 'group_buy' && (
        <div className="space-y-6 animate-fadeIn">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              toast.success(`👥 Paramètres d'Achat Groupé sauvegardés : Seuil ${groupSizeThreshold} membres, Réduction -${groupDiscountRate}% !`);
              securityService.logAction(`Configuration Achat Groupé : Seuil ${groupSizeThreshold}, Réduction -${groupDiscountRate}%`, 'Admin Principal', 'INFO');
            }} 
            className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4"
          >
            <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              👥 Configuration de l'Achat Groupé Dégressif
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Membres Cibles (Seuil)</label>
                <input 
                  type="number" 
                  value={groupSizeThreshold} 
                  onChange={(e) => setGroupSizeThreshold(Number(e.target.value))} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Taux de Réduction (%)</label>
                <input 
                  type="number" 
                  value={groupDiscountRate} 
                  onChange={(e) => setGroupDiscountRate(Number(e.target.value))} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Multiplier Don FHT (x2)</label>
                <select
                  value={doubleDonationFht ? 'true' : 'false'}
                  onChange={(e) => setDoubleDonationFht(e.target.value === 'true')}
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF] cursor-pointer"
                >
                  <option value="true" className="bg-slate-900">Oui (Doubler le don)</option>
                  <option value="false" className="bg-slate-900">Non (Don simple)</option>
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md"
            >
              Enregistrer les Règles d'Achat Groupé
            </button>
          </form>
        </div>
      )}

      {activeTab === 'raffles' && (
        <div className="space-y-6 animate-fadeIn">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const newRaf = {
                id: 'raf-' + Date.now(),
                productName: raffleProduct,
                totalTickets: raffleTickets,
                minKoraxScore: raffleMinScore,
                status: 'Actif' as const
              };
              setRafflesList([newRaf, ...rafflesList]);
              toast.success(`🎲 Raffle configurée pour "${raffleProduct}" (Score Korax >= ${raffleMinScore}) !`);
              securityService.logAction(`Configuration Raffle : ${raffleProduct}, Score >= ${raffleMinScore}`, 'Admin Principal', 'INFO');
            }} 
            className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4"
          >
            <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              🎲 Configurer un Tirage au Sort (Raffle)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Produit Exclusif Drop</label>
                <select
                  value={raffleProduct}
                  onChange={(e) => setRaffleProduct(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF] cursor-pointer"
                >
                  <option value="Hoodie Oversize Cyberpunk Cyan" className="bg-slate-900">Hoodie Oversize Cyberpunk Cyan</option>
                  <option value="Veste Bomber Urban Pro" className="bg-slate-900">Veste Bomber Urban Pro</option>
                  <option value="Casquette Snapback Novakorax X" className="bg-slate-900">Casquette Snapback Novakorax X</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Tickets Maximaux</label>
                <input 
                  type="number" 
                  value={raffleTickets} 
                  onChange={(e) => setRaffleTickets(Number(e.target.value))} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Score Korax Minimum</label>
                <input 
                  type="number" 
                  value={raffleMinScore} 
                  onChange={(e) => setRaffleMinScore(Number(e.target.value))} 
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" 
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md"
            >
              Créer la Raffle
            </button>
          </form>

          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">Raffles Actives ({rafflesList.length})</h4>
            {rafflesList.map((raf) => (
              <div key={raf.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between gap-4">
                <div>
                  <h5 className="text-xs font-bold text-white">{raf.productName}</h5>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">
                    Tickets : {raf.totalTickets} | Score Korax requis : <span className="text-[#00E5FF] font-bold">{raf.minKoraxScore}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">{raf.status}</span>
                  <button 
                    onClick={() => {
                      setRafflesList(rafflesList.filter(r => r.id !== raf.id));
                      toast.info("Raffle supprimée.");
                    }}
                    className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}