'use client';

import React, { useState } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  ShieldAlert, 
  CheckCircle2, 
  Info, 
  ShoppingBag, 
  Store, 
  Truck, 
  User, 
  Heart, 
  ShieldCheck, 
  FileText, 
  X, 
  ArrowUp,
  Scale,
  Lock,
  ChevronRight,
  Search
} from 'lucide-react';
import { SPACE_HELP_CONFIG, LEGAL_TERMS_SECTIONS } from '@/config/helpContent';
import { AppSpaceId, UserRole } from '@/types/help';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

interface ComprehensiveInlineGuideSectionProps {
  currentRole: 'client' | 'vendeur' | 'livreur' | 'home';
  isDarkMode?: boolean;
}

export default function ComprehensiveInlineGuideSection({
  currentRole,
  isDarkMode = true,
}: ComprehensiveInlineGuideSectionProps) {
  // Définir l'espace initial selon le rôle de l'utilisateur
  const initialSpace: AppSpaceId = 
    currentRole === 'vendeur' ? 'vendor' :
    currentRole === 'livreur' ? 'courier' :
    'market';

  const [selectedSpace, setSelectedSpace] = useState<AppSpaceId | 'cgu'>(initialSpace);
  const [activeGuideTab, setActiveGuideTab] = useState<'steps' | 'practices' | 'rules'>('steps');
  const [selectedLegalRole, setSelectedLegalRole] = useState<UserRole>('customer');
  const [legalSearchQuery, setLegalSearchQuery] = useState('');
  const [isSectionCollapsed, setIsSectionCollapsed] = useState(false);

  const spacesList: { id: AppSpaceId | 'cgu'; label: string; icon: string; roleBadge: string }[] = [
    { id: 'market', label: '🛍️ Acheteur / Client', icon: 'ShoppingBag', roleBadge: 'Acheteur' },
    { id: 'vendor', label: '🏪 Vendeur Pro / Créateur', icon: 'Store', roleBadge: 'Vendeur' },
    { id: 'courier', label: '🛵 Livreur Terrain', icon: 'Truck', roleBadge: 'Livreur' },
    { id: 'profile', label: '👤 Dressing Digital & NFC', icon: 'User', roleBadge: 'Titulaire NFC' },
    { id: 'fht', label: '💖 Fondation FHT (2%)', icon: 'Heart', roleBadge: 'Solidaire' },
    { id: 'cgu', label: '📜 CGU & Charte Complète', icon: 'Scale', roleBadge: 'Juridique' },
  ];

  const currentHelpContent = selectedSpace !== 'cgu' ? SPACE_HELP_CONFIG[selectedSpace] : null;
  const currentLegalSection = LEGAL_TERMS_SECTIONS.find(s => s.role === selectedLegalRole) || LEGAL_TERMS_SECTIONS[0];

  const filteredLegalArticles = currentLegalSection.articles.filter(article => {
    if (!legalSearchQuery.trim()) return true;
    const q = legalSearchQuery.toLowerCase();
    return (
      article.title.toLowerCase().includes(q) ||
      article.articleNumber.toLowerCase().includes(q) ||
      article.content.some(c => c.toLowerCase().includes(q))
    );
  });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ComponentErrorBoundary fallbackTitle="Documentation & Guides indisponibles">
      <section 
        id="novakorax-documentation-section"
        className="w-full max-w-7xl mx-auto pt-12 pb-28 sm:pb-36 px-3 sm:px-6 md:px-8 space-y-6"
      >
        {/* En-tête de la section avec Bouton de retour en haut & Fermeture X */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-black/80 via-[#0A1F44]/40 to-black/80 border border-white/15 backdrop-blur-2xl shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          
          {/* Halo d'ambiance */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-[#00E5FF]/15 to-transparent blur-3xl pointer-events-none" />

          <div className="space-y-2 z-10">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#00E5FF]">
              <Sparkles size={14} className="animate-spin" style={{ animationDuration: '8s' }} />
              <span>CENTRE OFFICIEL DE DOCUMENTATION & DÉONTOLOGIE</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-wider text-white">
              Modes d'Emploi, Bonnes Pratiques & Charte de Respect
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Faites défiler cette page pour découvrir l'intégralité des fonctionnalités, les garanties anti-contrefaçon NFC, le protocole de paiement sous séquestre et la charte de conduite partagée.
            </p>
          </div>

          {/* Boutons d'Action : Remonter & Replier X */}
          <div className="flex items-center gap-3 shrink-0 z-10 w-full md:w-auto justify-end">
            <button
              onClick={scrollToTop}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-sm group"
              title="Remonter tout en haut de votre espace de travail"
            >
              <ArrowUp size={15} className="group-hover:-translate-y-0.5 transition-transform text-[#00E5FF]" />
              <span>Haut de Page</span>
            </button>

            <button
              onClick={() => setIsSectionCollapsed(!isSectionCollapsed)}
              className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 shadow-sm"
              title={isSectionCollapsed ? "Déplier la documentation" : "Replier la documentation (X)"}
            >
              <X size={16} />
              <span>{isSectionCollapsed ? "Afficher le Guide" : "Replier (X)"}</span>
            </button>
          </div>

        </div>

        {/* Corps de la Documentation Déroulable */}
        {!isSectionCollapsed && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Barre de sélection de l'Espace / Guide à explorer */}
            <div className="flex p-1.5 rounded-2xl bg-black/60 border border-white/10 gap-1.5 overflow-x-auto shadow-inner">
              {spacesList.map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => setSelectedSpace(sp.id)}
                  className={`py-3 px-4 sm:px-5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                    selectedSpace === sp.id
                      ? 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-lg scale-[1.02]'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{sp.label}</span>
                </button>
              ))}
            </div>

            {/* VUE 1 : GUIDE DE L'ESPACE (ACHETEUR, VENDEUR, LIVREUR, NFC, FHT) */}
            {selectedSpace !== 'cgu' && currentHelpContent && (
              <div className="space-y-6">
                
                {/* Carte de Présentation du Rôle */}
                <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                        {currentHelpContent.roleBadge}
                      </span>
                      <h3 className="text-lg sm:text-xl font-black text-white">{currentHelpContent.title}</h3>
                    </div>

                    {/* Onglets : Mode d'Emploi | Bonnes Pratiques | Charte */}
                    <div className="flex p-1 bg-black/50 rounded-xl border border-white/10 gap-1 w-full sm:w-auto">
                      <button
                        onClick={() => setActiveGuideTab('steps')}
                        className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          activeGuideTab === 'steps' ? 'bg-[#00E5FF] text-slate-950 font-black shadow' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <BookOpen size={13} /> <span>Mode d'Emploi</span>
                      </button>

                      <button
                        onClick={() => setActiveGuideTab('practices')}
                        className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          activeGuideTab === 'practices' ? 'bg-[#FF7A00] text-slate-950 font-black shadow' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Sparkles size={13} /> <span>Bonnes Pratiques</span>
                      </button>

                      <button
                        onClick={() => setActiveGuideTab('rules')}
                        className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          activeGuideTab === 'rules' ? 'bg-rose-600 text-white font-black shadow' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <ShieldAlert size={13} /> <span>Charte & Sanctions</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl">
                    {currentHelpContent.subtitle}
                  </p>
                </div>

                {/* SOUS-ONGLET 1 : ÉTAPES DU MODE D'EMPLOI */}
                {activeGuideTab === 'steps' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentHelpContent.steps.map((step) => (
                        <div 
                          key={step.stepNumber}
                          className="p-6 rounded-2xl bg-black/40 border border-white/10 hover:border-[#00E5FF]/40 transition-all space-y-3 shadow-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-black text-sm flex items-center justify-center font-mono shrink-0">
                                {step.stepNumber}
                              </span>
                              <h4 className="text-sm font-bold text-white">{step.title}</h4>
                            </div>
                            {step.badge && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/5 text-cyan-300 border border-white/10 shrink-0">
                                {step.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-11">
                            {step.description}
                          </p>
                          {step.tip && (
                            <div className="ml-11 p-3 rounded-xl bg-[#00E5FF]/5 border border-[#00E5FF]/20 text-xs text-[#00E5FF] flex items-center gap-2">
                              <Info size={14} className="shrink-0" />
                              <span>{step.tip}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* FAQ Express */}
                    {currentHelpContent.quickFaq.length > 0 && (
                      <div className="pt-4 space-y-3">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 font-mono">
                          ❓ Questions Fréquentes — {currentHelpContent.roleBadge}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {currentHelpContent.quickFaq.map((faq, i) => (
                            <div key={i} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1.5">
                              <p className="text-xs font-bold text-white flex items-center gap-2">
                                <span className="text-[#FF7A00] font-black">Q.</span> {faq.question}
                              </p>
                              <p className="text-xs text-slate-300 leading-relaxed pl-5">
                                {faq.answer}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* SOUS-ONGLET 2 : BONNES PRATIQUES */}
                {activeGuideTab === 'practices' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentHelpContent.bestPractices.map((bp) => (
                        <div key={bp.id} className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                              <CheckCircle2 size={16} className="text-amber-400 shrink-0" />
                              <span>{bp.title}</span>
                            </h4>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded shrink-0 ${
                              bp.impact === 'Essentiel' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                              bp.impact === 'Important' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                              'bg-white/5 text-slate-300 border border-white/10'
                            }`}>
                              {bp.impact}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-6">
                            {bp.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SOUS-ONGLET 3 : CHARTE DE RESPECT & SANCTIONS */}
                {activeGuideTab === 'rules' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/30 space-y-2">
                      <div className="flex items-center gap-2 text-rose-300 font-black text-sm uppercase">
                        <ShieldAlert size={18} /> Charte de Conduite & Respect Tripartite
                      </div>
                      <p className="text-xs sm:text-sm text-rose-200 leading-relaxed">
                        Le respect strict des règles de courtoisie, de ponctualité et de loyauté commerciale conditionne l'accès aux privilèges et aux retraits de gains sur Novakorax.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {currentHelpContent.conductRules.map((rule) => (
                        <div key={rule.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-mono font-bold uppercase text-slate-400">
                              {rule.category}
                            </span>
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded shrink-0 ${
                              rule.sanctionLevel.includes('Bannissement')
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : rule.sanctionLevel.includes('Suspension')
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            }`}>
                              {rule.sanctionLevel}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
                            {rule.rule}
                          </p>
                          <p className="text-xs text-slate-400 font-mono pt-1 border-t border-white/5">
                            ⚡ <strong>Application :</strong> {rule.enforcement}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* VUE 2 : CONDITIONS GÉNÉRALES D'UTILISATION (CGU) INTÉGRALES */}
            {selectedSpace === 'cgu' && (
              <div className="space-y-6 animate-fadeIn">
                
                {/* Navigation par rôle pour les CGU & Barre de Recherche */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-5 rounded-2xl bg-black/50 border border-white/10">
                  <div className="flex p-1 rounded-xl bg-white/5 border border-white/10 gap-1 overflow-x-auto">
                    {LEGAL_TERMS_SECTIONS.map((sec) => (
                      <button
                        key={sec.role}
                        onClick={() => {
                          setSelectedLegalRole(sec.role);
                          setLegalSearchQuery('');
                        }}
                        className={`py-2 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                          selectedLegalRole === sec.role
                            ? 'bg-[#00E5FF] text-slate-950 font-black shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {sec.title}
                      </button>
                    ))}
                  </div>

                  <div className="relative min-w-[260px]">
                    <Search className="absolute left-3 top-3 text-slate-400" size={14} />
                    <input
                      type="text"
                      value={legalSearchQuery}
                      onChange={(e) => setLegalSearchQuery(e.target.value)}
                      placeholder="Rechercher un article..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                    />
                  </div>
                </div>

                {/* Articles affichés */}
                <div className="space-y-4">
                  {filteredLegalArticles.map((art, index) => (
                    <div 
                      key={`${selectedLegalRole}-${art.articleNumber}-${index}`}
                      className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#00E5FF]/10 text-[#00E5FF] font-mono font-bold text-xs border border-[#00E5FF]/25">
                          {art.articleNumber}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white">{art.title}</h4>
                      </div>
                      <div className="space-y-2 pl-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {art.content.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* Bloc de pied de section avec bouton Remonter */}
            <div className="p-6 rounded-3xl bg-black/50 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <Lock size={18} className="text-emerald-400 shrink-0" />
                <span>Documentation contractuelle et légale certifiée Novakorax • Version 2.4</span>
              </div>
              <button
                onClick={scrollToTop}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <ArrowUp size={14} />
                <span>Retourner en haut à mon espace</span>
              </button>
            </div>

          </div>
        )}

      </section>
    </ComponentErrorBoundary>
  );
}
