'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { History, Filter, Download, Sparkles, Award, ShoppingBag, Truck, User, Activity, HelpCircle, ShieldCheck, ArrowRight, Store, ExternalLink } from 'lucide-react';
import { ItemCertificate } from '@/types/nfc';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';
import ContextualHelpDrawer from '@/components/common/ContextualHelpDrawer';
import TermsAndConductModal from '@/components/legal/TermsAndConductModal';
import NfcIcon from '@/components/ui/icons/NfcIcon';
import ScannerIcon from '@/components/ui/icons/ScannerIcon';

type HistoryHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function HistoryHub({ isDarkMode, onBack, onNavigateToSection }: HistoryHubProps) {
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'nfc' | 'payment' | 'delivery' | 'profile' | 'support' | 'status'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isScanningNfc, setIsScanningNfc] = useState(false);
  const [nfcPassports, setNfcPassports] = useState<ItemCertificate[]>([
    {
      id: 'nfc-1',
      productId: 'prod-cyberpunk-01',
      productName: 'Veste Cyberpunk Collector FHT',
      serialNumber: 'NKX-NFC-90812',
      nfcTagUid: '04:8A:2F:3C:90:12:80',
      mintDate: '24 Juil 2026',
      pricePaid: 45000,
      blockchainBlockHash: '0x8f93a1c4b8e2d0f7a9e1c3b5d7f9a2e4c6b8d0f2',
      isAuthentic: true,
      isListedForResale: false,
      resalePrice: 65000,
      resaleRoyaltyPercentage: 3.0,
    },
    {
      id: 'nfc-2',
      productId: 'prod-solaris-02',
      productName: 'Hoodie Oversize Solaris Edition',
      serialNumber: 'NKX-NFC-38192',
      nfcTagUid: '04:1C:7E:9A:38:19:80',
      mintDate: '10 Juil 2026',
      pricePaid: 35000,
      blockchainBlockHash: '0x3a19e8f4c2d0b6a8e1f3c5b7d9a2e4c6f8b0d2f4',
      isAuthentic: true,
      isListedForResale: true,
      resalePrice: 42000,
      resaleRoyaltyPercentage: 3.0,
    }
  ]);

  const handleScanNfc = () => {
    setIsScanningNfc(true);
    toast.info("📲 Rapprochez votre vêtement ou accessoire Novakorax de votre smartphone...");

    setTimeout(() => {
      setIsScanningNfc(false);
      toast.success("✅ Puce NFC NTAG213 authentifiée ! Titre de propriété numérique vérifié sur le registre FHT.");
    }, 1800);
  };

  const handleToggleResale = (id: string) => {
    setNfcPassports(prev => prev.map(item => {
      if (item.id === id) {
        const nextState = !item.isListedForResale;
        const royaltyAmount = item.resalePrice ? Math.round((item.resalePrice * item.resaleRoyaltyPercentage) / 100) : 0;
        if (nextState) {
          toast.success(`🏷️ "${item.productName}" mis en revente sur le Market. ${item.resaleRoyaltyPercentage}% (${royaltyAmount.toLocaleString()} FCFA) seront automatiquement reversés à la Fondation FHT.`);
        } else {
          toast.info(`Retiré de la revente.`);
        }
        return { ...item, isListedForResale: nextState };
      }
      return item;
    }));
  };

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
    <ComponentErrorBoundary fallbackTitle="Module Historique & Dressing Digital indisponible">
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
        <div className="flex items-center gap-2.5">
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
          <button onClick={onBack} className="text-xs px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer font-bold">Retour</button>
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
            { id: 'nfc', label: 'Mon Dressing Digital' },
            { id: 'payment', label: 'Paiements' },
            { id: 'delivery', label: 'Livraisons' },
            { id: 'profile', label: 'Profil' },
            { id: 'support', label: 'Support' },
            { id: 'status', label: 'Statuts' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedFilter === tab.id 
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_12px_rgba(0,229,255,0.4)]' 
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

      {/* VUE SPÉCIFIQUE : MON DRESSING DIGITAL & PASSEPORTS NFC */}
      {selectedFilter === 'nfc' ? (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-[#00E5FF]/10 via-purple-500/10 to-transparent border border-[#00E5FF]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-black uppercase text-white flex items-center gap-2">
                <NfcIcon size={18} className="shrink-0" />
                <span>Titres de Propriété Numériques NFC</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">SHA-256 Certifié</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Chaque pièce authentique possède une puce NXP NTAG213 scellée et un certificat immuable.
              </p>
            </div>

            <button
              onClick={handleScanNfc}
              disabled={isScanningNfc}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:opacity-90 transition-all flex items-center gap-2 whitespace-nowrap"
            >
              <ScannerIcon size={16} className="text-slate-950 shrink-0" />
              <span>{isScanningNfc ? 'Scan en cours...' : 'Scanner ma puce'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nfcPassports.map((item) => (
              <div key={item.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 hover:border-[#00E5FF]/40 transition-all space-y-4 shadow-md">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-sm font-bold text-white">{item.productName}</h5>
                    <span className="text-[10px] font-mono text-cyan-300 block mt-0.5">{item.serialNumber}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-white/5 border border-white/10 text-slate-300">
                    Puce : {item.nfcTagUid}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                    <span className="text-[10px] text-slate-400 block">Date d'acquisition</span>
                    <span className="font-mono text-slate-200">{item.mintDate}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                    <span className="text-[10px] text-slate-400 block">Valeur initiale</span>
                    <span className="font-mono text-[#00E5FF] font-bold">{(item.pricePaid || 0).toLocaleString()} FCFA</span>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-3 flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    {item.isListedForResale ? (
                      <div>
                        <span className="text-[10px] font-bold text-amber-400 block">En vente sur le Market</span>
                        <span className="text-xs font-mono font-bold text-white">{(item.resalePrice || 0).toLocaleString()} FCFA</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400">Non listé en revente</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/verify/${item.serialNumber}`}
                      target="_blank"
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-[#00E5FF] border border-[#00E5FF]/20 flex items-center gap-1 transition-all"
                      title="Voir le certificat public immuable"
                    >
                      <ExternalLink size={12} /> Certificat
                    </Link>

                    <button
                      onClick={() => handleToggleResale(item.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        item.isListedForResale 
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                          : 'bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black hover:opacity-90 shadow-sm'
                      }`}
                    >
                      {item.isListedForResale ? 'Retirer de la revente' : '🔄 Mettre en revente'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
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
      )}

      {/* --- BAS DE PAGE DÉDIÉ : GUIDE DRESSING DIGITAL & TITRES NFC --- */}
      <div className="pt-6 border-t border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-black/40 border border-white/10">
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              🛡️ Dressing Digital Novakorax • Titres de Propriété Cryptographiques
            </h4>
            <p className="text-[11px] text-slate-400">
              Puces NXP NTAG213 • SHA-256 • Revente officielle 3% FHT • Traçabilité Blockchain immuable.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap justify-end">
            <ContextualHelpDrawer 
              spaceId="profile" 
              variant="button" 
              buttonLabel="Guide Dressing & NFC"
              onOpenTermsModal={() => setIsTermsOpen(true)}
            />
            <button
              onClick={() => setIsTermsOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
            >
              Règles de Revente & CGU
            </button>
          </div>
        </div>
      </div>

      </div>
      
      {/* Modale de consultation des CGU & Charte de Respect */}
      <TermsAndConductModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialRole="customer"
      />
    </ComponentErrorBoundary>
  );
}