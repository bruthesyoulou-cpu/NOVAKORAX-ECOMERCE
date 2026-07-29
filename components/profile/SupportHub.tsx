'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Headphones, Ticket, HelpCircle, BarChart3, ArrowRight, Download, Sparkles, Store, ShieldAlert } from 'lucide-react';
import TechnicalAssistanceTab from '@/components/profile/support/TechnicalAssistanceTab';
import OpenTicketsTab from '@/components/profile/support/OpenTicketsTab';
import FaqTab from '@/components/profile/support/FaqTab';
import SupportAnalyticsAI from '@/components/profile/support/SupportAnalyticsAI';

type SupportHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function SupportHub({ isDarkMode, onBack, onNavigateToSection }: SupportHubProps) {
  const [activeTab, setActiveTab] = useState<'assistance' | 'tickets' | 'faq' | 'analytics' | 'vendor-dispute'>('assistance');

  const handleExport = (format: 'PDF' | 'CSV') => {
    toast.success(`Exportation du rapport de support au format ${format} réussie !`);
  };

  const handleOpenVendorDispute = () => {
    toast.success("Ticket de litige / contestation de refus vendeur transmis à l'IA Master HEAVEN TERRENCE.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      {/* En-tête du Hub */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-3">
            <Headphones size={28} /> Hub Support & Assistance
          </h2>
          <p className="text-xs text-slate-400 mt-1">Assistance technique, gestion de vos tickets ouverts et FAQ intelligente IA KATH.</p>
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

      {/* Raccourci d'ouverture de litige ou refus de dossier vendeur */}
      <div className="p-5 rounded-3xl border border-rose-500/40 bg-gradient-to-r from-rose-500/10 via-transparent to-transparent flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400">
            <ShieldAlert size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider text-rose-400">Litige ou Refus de Dossier Vendeur</h4>
            <p className="text-xs text-slate-300">Contestez un refus d'accréditation ou ouvrez un ticket d'arbitrage auprès de l'IA Master.</p>
          </div>
        </div>
        <button
          onClick={handleOpenVendorDispute}
          className="px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold hover:bg-rose-500/30 transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Ticket size={14} /> Ouvrir un ticket litige vendeur
        </button>
      </div>

      {/* Navigation par onglets internes */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'assistance', label: 'Assistance Technique', icon: Headphones },
          { id: 'tickets', label: 'Tickets & Litiges', icon: Ticket },
          { id: 'faq', label: 'FAQ Interactive', icon: HelpCircle },
          { id: 'analytics', label: 'Analyses & IA KATH', icon: BarChart3 },
          { id: 'vendor-dispute', label: 'Arbitrage Vendeur', icon: Store },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Affichage conditionnel des sous-onglets */}
      <div className="space-y-6">
        {activeTab === 'assistance' && <TechnicalAssistanceTab isDarkMode={isDarkMode} />}
        {activeTab === 'tickets' && <OpenTicketsTab isDarkMode={isDarkMode} />}
        {activeTab === 'faq' && <FaqTab isDarkMode={isDarkMode} />}
        {activeTab === 'analytics' && <SupportAnalyticsAI isDarkMode={isDarkMode} />}
        {activeTab === 'vendor-dispute' && (
          <div className="p-6 rounded-2xl border border-white/10 bg-black/30 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-rose-400">Centre d'Arbitrage & Contestation Vendeur</h3>
            <p className="text-xs text-slate-300">
              Si votre demande d'ouverture de boutique streetwear a été refusée ou suspendue par l'analyse anti-fraude Hub KATH, vous pouvez soumettre des pièces justificatives complémentaires pour réexamen direct par l'IA Master.
            </p>
            <div className="p-4 rounded-xl border border-white/10 bg-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h4 className="text-xs font-bold text-white">Dossier #NX-882-REF</h4>
                <p className="text-[10px] text-slate-400">Statut : En attente de révision manuelle / arbitrage IA</p>
              </div>
              <button
                onClick={() => toast.success("Nouvelles pièces justificatives transmises avec succès.")}
                className="px-4 py-2 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-bold hover:bg-[#00E5FF]/30 cursor-pointer"
              >
                Envoyer des justificatifs
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Liens transversaux vers les cartes reliées (Historique, Paiement, Livraison) */}
      <div className="border-t border-white/10 pt-6 flex flex-wrap gap-3">
        {onNavigateToSection && (
          <>
            <button
              onClick={() => {
                onNavigateToSection(3);
                toast.info("Redirection vers le Hub Historique...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📜 Voir l'Historique des tickets</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(4);
                toast.info("Redirection vers Paiement & Fidélité...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>💳 Gérer les litiges de paiement</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(6);
                toast.info("Redirection vers la Card Livraison...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📍 Problèmes de livraison & commandes</span> <ArrowRight size={12} />
            </button>
          </>
        )}
      </div>

    </div>
  );
}