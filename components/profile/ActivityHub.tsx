'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { BarChart3, TrendingUp, LineChart, Award, Sparkles, ArrowRight } from 'lucide-react';
import UsageStatsTab from '@/components/profile/activity/UsageStatsTab';
import PersonalPerformanceTab from '@/components/profile/activity/PersonalPerformanceTab';
import ChartsTab from '@/components/profile/activity/ChartsTab';
import BadgesTab from '@/components/profile/activity/BadgesTab';
import ActivitySmartAI from '@/components/profile/activity/ActivitySmartAI';

type ActivityHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function ActivityHub({ isDarkMode, onBack, onNavigateToSection }: ActivityHubProps) {
  const [activeTab, setActiveTab] = useState<'stats' | 'performance' | 'charts' | 'badges' | 'ai'>('stats');

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      {/* En-tête du Hub */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-3">
            <BarChart3 size={28} /> Hub Activité & Performances
          </h2>
          <p className="text-xs text-slate-400 mt-1">Statistiques d'utilisation, performances personnelles, graphiques d'évolution et badges de gamification.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-xs px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">Retour</button>
        </div>
      </div>

      {/* Navigation par onglets internes */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'stats', label: "Statistiques d'Utilisation", icon: BarChart3 },
          { id: 'performance', label: 'Performances Personnelles', icon: TrendingUp },
          { id: 'charts', label: 'Graphiques & Évolution', icon: LineChart },
          { id: 'badges', label: 'Badges & Récompenses', icon: Award },
          { id: 'ai', label: 'IA KATH & Analyses', icon: Sparkles },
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
        {activeTab === 'stats' && <UsageStatsTab isDarkMode={isDarkMode} />}
        {activeTab === 'performance' && <PersonalPerformanceTab isDarkMode={isDarkMode} />}
        {activeTab === 'charts' && <ChartsTab isDarkMode={isDarkMode} />}
        {activeTab === 'badges' && <BadgesTab isDarkMode={isDarkMode} />}
        {activeTab === 'ai' && <ActivitySmartAI isDarkMode={isDarkMode} />}
      </div>

      {/* Liens transversaux vers les cartes reliées (Historique, Paiement, Livraison, Support, Sécurité) */}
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
              <span>📜 Voir l'Historique des actions</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(4);
                toast.info("Redirection vers Paiement & Fidélité...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>💳 Voir les transactions liées</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(6);
                toast.info("Redirection vers le Hub Livraison...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📍 Voir les livraisons et commandes</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(5);
                toast.info("Redirection vers le Support...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>🛟 Suivre les tickets et l'assistance</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(7);
                toast.info("Redirection vers les Options Avancées...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>⚙️ Voir la sécurité et les connexions</span> <ArrowRight size={12} />
            </button>
          </>
        )}
      </div>

    </div>
  );
}