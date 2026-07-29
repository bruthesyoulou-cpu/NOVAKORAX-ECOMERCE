'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Cpu, Lightbulb, Zap, Award, ArrowRight, Package, AlertTriangle, TrendingUp, Store } from 'lucide-react';
import KathChatTab from '@/components/profile/ai-kath/KathChatTab';
import KathPredictiveTab from '@/components/profile/ai-kath/KathPredictiveTab';
import KathRecommendationsTab from '@/components/profile/ai-kath/KathRecommendationsTab';
import KathAutomationTab from '@/components/profile/ai-kath/KathAutomationTab';
import KathSmartHub from '@/components/profile/ai-kath/KathSmartHub';

type AIIKathHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function AIIKathHub({ isDarkMode, onBack, onNavigateToSection }: AIIKathHubProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'predictive' | 'recommendations' | 'automation' | 'smart' | 'vendor-stock'>('chat');

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      {/* En-tête du Hub */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-3">
            <Sparkles size={28} /> Hub IA KATH & Assistance Intelligente
          </h2>
          <p className="text-xs text-slate-400 mt-1">Interface de dialogue, analyse prédictive, recommandations personnalisées et automatisation de votre compte.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-xs px-4 py-2 rounded-xl bg-white/10 hover:bg-white/25 transition-all cursor-pointer font-bold">Retour</button>
        </div>
      </div>

      {/* Module d'analyse en direct des stocks streetwear & alertes proactives IA */}
      <div className="p-5 rounded-3xl border border-[#00E5FF]/40 bg-gradient-to-r from-[#00E5FF]/10 via-transparent to-[#FF7A00]/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#00E5FF]/20 text-[#00E5FF]">
            <Package size={24} />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-[#FF7A00] uppercase tracking-wider">Alerte Proactive IA KATH</span>
            <h4 className="text-sm font-black text-white">Analyse des Stocks Streetwear Novakorax</h4>
            <p className="text-xs text-slate-300">Les stocks de hoodies édition limitée diminuent (Reste 12 unités). Réapprovisionnement conseillé sous 48h.</p>
          </div>
        </div>
        <button
          onClick={() => {
            setActiveTab('vendor-stock');
            toast.success("Ouverture de l'analyse détaillée des stocks boutique.");
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:opacity-90 transition-all flex items-center gap-1.5 whitespace-nowrap"
        >
          <Store size={14} /> Voir le rapport stocks
        </button>
      </div>

      {/* Navigation par onglets internes */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'chat', label: 'Dialogue Direct', icon: Sparkles },
          { id: 'predictive', label: 'Analyse Prédictive', icon: Cpu },
          { id: 'recommendations', label: 'Recommandations', icon: Lightbulb },
          { id: 'automation', label: 'Automatisation', icon: Zap },
          { id: 'smart', label: 'Hub & Badge KATH', icon: Award },
          { id: 'vendor-stock', label: 'Stocks & Boutique', icon: Package },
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
        {activeTab === 'chat' && <KathChatTab isDarkMode={isDarkMode} />}
        {activeTab === 'predictive' && <KathPredictiveTab isDarkMode={isDarkMode} />}
        {activeTab === 'recommendations' && <KathRecommendationsTab isDarkMode={isDarkMode} />}
        {activeTab === 'automation' && <KathAutomationTab isDarkMode={isDarkMode} />}
        {activeTab === 'smart' && <KathSmartHub isDarkMode={isDarkMode} />}
        {activeTab === 'vendor-stock' && (
          <div className="p-6 rounded-2xl border border-white/10 bg-black/30 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                <TrendingUp size={16} className="text-[#FF7A00]" /> État en Direct de la Boutique Streetwear Novakorax
              </h3>
              <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                IA Master Synchronisée 🟢
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Hoodies Oversize Noir</span>
                <h4 className="text-lg font-bold text-white font-mono">12 en stock</h4>
                <p className="text-[10px] text-amber-400">⚠️ Seuil critique atteint</p>
              </div>
              <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Casquettes Novakorax</span>
                <h4 className="text-lg font-bold text-white font-mono">48 en stock</h4>
                <p className="text-[10px] text-emerald-400">✅ Stock optimal</p>
              </div>
              <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">T-shirts Édition Limitée</span>
                <h4 className="text-lg font-bold text-white font-mono">8 en stock</h4>
                <p className="text-[10px] text-rose-400">🔥 Forte demande ce week-end</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-950/20 flex items-start gap-3">
              <Sparkles size={18} className="text-[#00E5FF] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-[#00E5FF]">Recommandation Automatique de l'IA KATH</h4>
                <p className="text-xs text-slate-300">
                  "Je peux programmer un réapprovisionnement automatique auprès de ton atelier partenaire dès que le stock descend sous 5 unités. Veux-tu activer cette règle ?"
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Liens transversaux vers toutes les autres cartes de l'application */}
      <div className="border-t border-white/10 pt-6 flex flex-wrap gap-3">
        {onNavigateToSection && (
          <>
            <button
              onClick={() => {
                onNavigateToSection(3);
                toast.info("Redirection vers l'Historique...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📜 Analyser l'Historique passé</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(4);
                toast.info("Redirection vers Paiement & Fidélité...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>💳 Gérer les dépenses et points</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(6);
                toast.info("Redirection vers la Livraison...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📍 Optimiser les adresses de livraison</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(5);
                toast.info("Redirection vers le Support...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>🛟 Prévenir les tickets via KATH</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(7);
                toast.info("Redirection vers les Options Avancées...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>⚙️ Configurer la sécurité de protection</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(8);
                toast.info("Redirection vers l'Activité...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📊 Booster les performances et statistiques</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(1);
                toast.info("Redirection vers l'Identité Visuelle...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>🎨 Adapter le profil Vendeur/Client</span> <ArrowRight size={12} />
            </button>
          </>
        )}
      </div>

    </div>
  );
}