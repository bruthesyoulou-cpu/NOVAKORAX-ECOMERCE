'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { History, Filter, Download, Sparkles, Award, ShoppingBag, Truck, User, Activity, HelpCircle, ShieldCheck, ArrowRight, Store } from 'lucide-react';

type HistoryHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function HistoryHub({ isDarkMode, onBack, onNavigateToSection }: HistoryHubProps) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'payment' | 'delivery' | 'profile' | 'activity' | 'support' | 'status'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Données factices structurées pour la timeline avec ciblage des sections + intégration Hub Vendeur
  const historyItems = [
    { id: 1, type: 'payment', title: 'Achat Pack Vendeur Pro', description: 'Paiement de l’abonnement mensuel de la boutique.', date: '24 Juil 2026 - 14:20', icon: ShoppingBag, color: 'text-[#00E5FF]', bg: 'bg-[#00E5FF]/10', targetSection: 4, linkText: 'Voir Paiement & Fidélité' },
    { id: 2, type: 'delivery', title: 'Commande #NX-892 Livrée', description: 'Livraison express effectuée à votre adresse.', date: '22 Juil 2026 - 10:15', icon: Truck, color: 'text-emerald-400', bg: 'bg-emerald-500/10', targetSection: 6, linkText: 'Voir Adresse & Livraison' },
    { id: 3, type: 'status', title: 'Validation Rôle Vendeur & IA Master', description: 'Statut mis à jour : Vendeur validé par l’administrateur et arbitrage IA.', date: '18 Juil 2026 - 09:00', icon: ShieldCheck, color: 'text-[#FF7A00]', bg: 'bg-[#FF7A00]/10', targetSection: 1, linkText: 'Voir Identité Visuelle & Hub Vendeur' },
    { id: 4, type: 'profile', title: 'Mise à jour Identité Visuelle', description: 'Modification de la photo de profil et de la couverture.', date: '15 Juil 2026 - 16:45', icon: User, color: 'text-purple-400', bg: 'bg-purple-500/10', targetSection: 1, linkText: 'Voir Identité Visuelle' },
    { id: 5, type: 'support', title: 'Ticket Support #TK-402 Résolu', description: 'Demande d’assistance technique clôturée avec succès.', date: '10 Juil 2026 - 11:30', icon: HelpCircle, color: 'text-amber-400', bg: 'bg-amber-500/10', targetSection: 5, linkText: 'Voir Support' },
  ];

  const filteredItems = historyItems.filter(item => {
    const matchesFilter = selectedFilter === 'all' || item.type === selectedFilter;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleExport = (format: 'PDF' | 'CSV') => {
    toast.success(`Exportation de l'historique au format ${format} réussie !`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      {/* En-tête du Hub */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-3">
            <History size={28} /> Hub Historique & Activité
          </h2>
          <p className="text-xs text-slate-400 mt-1">Suivi global et chronologique de toutes vos actions sur l'écosystème Novakorax.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleExport('CSV')}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Download size={14} /> Export CSV
          </button>
          <button 
            onClick={() => handleExport('PDF')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={14} /> Export PDF
          </button>
          <button onClick={onBack} className="text-xs px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">Retour</button>
        </div>
      </div>

      {/* IA KATH - Insights Automatiques & Synchronisation Hub Vendeur */}
      <div className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 flex items-start gap-4">
        <div className="p-3 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF]">
          <Sparkles size={22} />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF]">Insights IA KATH & Hub Vendeur</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            "Toutes les transactions de votre boutique streetwear, abonnements et livraisons sont automatiquement centralisées et synchronisées dans ce journal."
          </p>
        </div>
      </div>

      {/* Badges d'activité & Récompenses */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
          <Award size={14} /> Client Fidèle
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
          <ShieldCheck size={14} /> Vendeur Actif Validé
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF] text-xs font-bold">
          <Store size={14} /> Boutique Novakorax Connectée
        </div>
      </div>

      {/* Filtres dynamiques & Recherche */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'payment', label: 'Paiements' },
            { id: 'delivery', label: 'Livraisons' },
            { id: 'profile', label: 'Profil' },
            { id: 'support', label: 'Support' },
            { id: 'status', label: 'Statuts' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedFilter === tab.id 
                  ? 'bg-[#FF7A00] text-slate-950 shadow-[0_0_10px_rgba(255,122,0,0.4)]' 
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Rechercher dans l'historique..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-4 py-2 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none w-full md:w-64 font-mono"
        />
      </div>

      {/* Timeline animée */}
      <div className="relative border-l border-white/10 ml-4 pl-6 space-y-8 py-2">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="relative group transition-all transform hover:translate-x-1">
              {/* Point de la timeline */}
              <div className={`absolute -left-[31px] top-0 w-8 h-8 rounded-full ${item.bg} border border-white/20 flex items-center justify-center ${item.color}`}>
                <Icon size={14} />
              </div>

              {/* Contenu de l'élément */}
              <div className="p-5 rounded-2xl border border-white/10 bg-black/30 hover:border-[#00E5FF]/40 transition-all space-y-2">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold tracking-wide">{item.title}</h4>
                  <span className="text-[10px] font-mono text-slate-400">{item.date}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                
                {/* Lien direct interactif vers la card correspondante */}
                {onNavigateToSection && (
                  <button
                    onClick={() => {
                      onNavigateToSection(item.targetSection);
                      toast.info(`Redirection vers : ${item.linkText}`);
                    }}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#00E5FF] hover:underline cursor-pointer pt-1"
                  >
                    <span>🔗 {item.linkText}</span>
                    <ArrowRight size={12} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {filteredItems.length === 0 && (
          <p className="text-xs text-slate-400 italic">Aucun historique trouvé pour cette sélection.</p>
        )}
      </div>

    </div>
  );
}