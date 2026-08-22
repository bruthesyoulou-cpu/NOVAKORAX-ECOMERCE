'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  HelpCircle, 
  X, 
  BookOpen, 
  Sparkles, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  ExternalLink,
  ChevronRight,
  Info,
  ShoppingBag,
  Store,
  Truck,
  User,
  Heart,
  ShieldCheck,
  Maximize2
} from 'lucide-react';
import { AppSpaceId } from '@/types/help';
import { SPACE_HELP_CONFIG } from '@/config/helpContent';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

interface ContextualHelpDrawerProps {
  spaceId: AppSpaceId;
  variant?: 'icon' | 'badge' | 'button' | 'footer_link' | 'footer_card';
  buttonLabel?: string;
  onOpenTermsModal?: () => void;
  className?: string;
}

export default function ContextualHelpDrawer({
  spaceId,
  variant = 'footer_link',
  buttonLabel = 'Guide & Règles',
  onOpenTermsModal,
  className = '',
}: ContextualHelpDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'steps' | 'practices' | 'rules'>('steps');

  // Gestion de la touche Échap pour retour instantané à l'endroit où le user se trouve
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const content = SPACE_HELP_CONFIG[spaceId] || SPACE_HELP_CONFIG.market;

  const renderIcon = (name: string, size = 20) => {
    switch (name) {
      case 'ShoppingBag': return <ShoppingBag size={size} />;
      case 'Store': return <Store size={size} />;
      case 'Truck': return <Truck size={size} />;
      case 'User': return <User size={size} />;
      case 'Heart': return <Heart size={size} />;
      default: return <ShieldCheck size={size} />;
    }
  };

  return (
    <ComponentErrorBoundary fallbackTitle="Aide contextuelle indisponible">
      <>
        {/* ========================================================= */}
        {/* BOUTONS DÉCLENCHEURS (NON-INTRUSIFS & AÉRÉS)               */}
        {/* ========================================================= */}
        {variant === 'footer_link' && (
          <button
            onClick={() => setIsOpen(true)}
            className={`inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#00E5FF] transition-colors cursor-pointer font-medium hover:underline ${className}`}
          >
            <HelpCircle size={14} className="text-[#00E5FF] shrink-0" />
            <span>{buttonLabel || `Mode d'emploi ${content.roleBadge}`}</span>
          </button>
        )}

        {variant === 'footer_card' && (
          <div 
            onClick={() => setIsOpen(true)}
            className={`p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 hover:border-[#00E5FF]/40 transition-all cursor-pointer flex items-center justify-between gap-4 group ${className}`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 group-hover:scale-105 transition-transform">
                {renderIcon(content.iconName, 18)}
              </div>
              <div className="space-y-0.5 text-left">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white group-hover:text-[#00E5FF] transition-colors">{content.title}</h4>
                  <span className="px-2 py-0.2 rounded text-[9px] font-mono bg-white/5 text-slate-400">{content.roleBadge}</span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-1">{content.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#00E5FF] shrink-0">
              <span className="hidden sm:inline">Consulter</span>
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        )}

        {variant === 'icon' && (
          <button
            onClick={() => setIsOpen(true)}
            aria-label={`Guide et aide pour ${content.title}`}
            title={`Guide & Règles d'utilisation (${content.roleBadge})`}
            className={`w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-[#00E5FF] border border-white/10 hover:border-[#00E5FF]/40 flex items-center justify-center transition-all cursor-pointer shadow-sm ${className}`}
          >
            <HelpCircle size={16} />
          </button>
        )}

        {variant === 'badge' && (
          <button
            onClick={() => setIsOpen(true)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 hover:border-[#00E5FF]/40 flex items-center gap-1.5 transition-all cursor-pointer ${className}`}
          >
            <HelpCircle size={13} className="text-[#00E5FF]" />
            <span className="text-[11px]">{buttonLabel}</span>
          </button>
        )}

        {variant === 'button' && (
          <button
            onClick={() => setIsOpen(true)}
            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-white/5 hover:bg-[#00E5FF]/10 text-slate-300 hover:text-white border border-white/10 hover:border-[#00E5FF]/40 flex items-center gap-2 transition-all cursor-pointer shadow-sm ${className}`}
          >
            <HelpCircle size={14} className="text-[#00E5FF]" />
            <span>{buttonLabel}</span>
          </button>
        )}

        {/* ========================================================= */}
        {/* TIROIR LATÉRAL CONTEXTUEL (SLIDE-OVER SHEET)              */}
        {/* ========================================================= */}
        {isOpen && (
          <div className="fixed inset-0 z-[9999] flex justify-end animate-fadeIn">
            
            {/* Arrière-plan sombre semi-transparent */}
            <div 
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
            />

            {/* Volet Latéral Haute Couture Sans Superposition */}
            <div className="relative w-full max-w-lg bg-[#090D16] border-l border-white/10 shadow-2xl h-full flex flex-col z-10 text-white overflow-hidden animate-slideLeft">
              
              {/* Lueur d'ambiance */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-b from-[#00E5FF]/10 to-transparent blur-3xl pointer-events-none" />

              {/* En-Tête du Tiroir Aéré avec Bouton X Très Visible */}
              <div className="p-5 sm:p-6 border-b border-white/10 flex items-start justify-between gap-4 z-10 bg-black/40 backdrop-blur-xl">
                <div className="flex items-start gap-3.5">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30 shrink-0 mt-0.5">
                    {renderIcon(content.iconName, 22)}
                  </div>
                  <div className="flex flex-col items-start gap-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20">
                      {content.roleBadge}
                    </span>
                    <h3 className="text-base font-black text-white leading-snug pt-0.5">{content.title}</h3>
                  </div>
                </div>

                {/* Bouton X de Fermeture avec Retour Immédiat à l'Écran */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-sm hover:scale-105"
                  title="Fermer et revenir à l'application (Échap)"
                  aria-label="Fermer et revenir"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Barre de navigation des 3 Onglets */}
              <div className="p-3 bg-black/60 border-b border-white/5 flex gap-1.5 z-10">
                <button
                  onClick={() => setActiveTab('steps')}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'steps'
                      ? 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <BookOpen size={13} />
                  <span>Mode d'Emploi</span>
                </button>

                <button
                  onClick={() => setActiveTab('practices')}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'practices'
                      ? 'bg-gradient-to-r from-amber-400 to-[#FF7A00] text-slate-950 font-black shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Sparkles size={13} />
                  <span>Bonnes Pratiques</span>
                </button>

                <button
                  onClick={() => setActiveTab('rules')}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'rules'
                      ? 'bg-gradient-to-r from-rose-500 to-indigo-600 text-white font-black shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <ShieldAlert size={13} />
                  <span>Charte & Respect</span>
                </button>
              </div>

              {/* Contenu Défilant Aéré */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 z-10">
                
                {/* ONGLET 1 : MODE D'EMPLOI */}
                {activeTab === 'steps' && (
                  <div className="space-y-4 animate-fadeIn">
                    <p className="text-xs text-slate-300 leading-relaxed">{content.subtitle}</p>

                    <div className="space-y-3 pt-1">
                      {content.steps.map((step) => (
                        <div 
                          key={step.stepNumber} 
                          className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#00E5FF]/30 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="w-6 h-6 rounded-lg bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-black text-xs flex items-center justify-center font-mono shrink-0">
                                {step.stepNumber}
                              </span>
                              <h4 className="text-xs font-black text-white">{step.title}</h4>
                            </div>
                            {step.badge && (
                              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-white/5 text-cyan-300 border border-white/10 shrink-0">
                                {step.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed pl-8">
                            {step.description}
                          </p>
                          {step.tip && (
                            <div className="ml-8 mt-2 p-2.5 rounded-xl bg-[#00E5FF]/5 border border-[#00E5FF]/20 text-[11px] text-[#00E5FF] flex items-center gap-2">
                              <Info size={12} className="shrink-0" />
                              <span>{step.tip}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {content.quickFaq.length > 0 && (
                      <div className="space-y-3 pt-4 border-t border-white/10">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Questions Fréquentes</h4>
                        <div className="space-y-2">
                          {content.quickFaq.map((faq, i) => (
                            <div key={i} className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
                              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                                <span className="text-[#FF7A00]">Q.</span> {faq.question}
                              </p>
                              <p className="text-[11px] text-slate-400 leading-relaxed pl-4">
                                {faq.answer}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ONGLET 2 : BONNES PRATIQUES */}
                {activeTab === 'practices' && (
                  <div className="space-y-4 animate-fadeIn">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Recommandations pour maximiser la sécurité, la rapidité et la satisfaction sur Novakorax.
                    </p>

                    <div className="space-y-3 pt-1">
                      {content.bestPractices.map((bp) => (
                        <div key={bp.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold text-white flex items-center gap-2">
                              <CheckCircle2 size={14} className="text-amber-400 shrink-0" />
                              <span>{bp.title}</span>
                            </h4>
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded shrink-0 ${
                              bp.impact === 'Essentiel' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                              bp.impact === 'Important' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                              'bg-white/5 text-slate-300 border border-white/10'
                            }`}>
                              {bp.impact}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed pl-5">
                            {bp.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ONGLET 3 : CHARTE & RESPECT MUTUEL */}
                {activeTab === 'rules' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30 space-y-2">
                      <div className="flex items-center gap-2 text-rose-300 font-black text-xs uppercase">
                        <ShieldAlert size={16} /> Charte de Respect Tripartite
                      </div>
                      <p className="text-xs text-rose-200 leading-relaxed">
                        Le respect scrupuleux entre Clients, Vendeurs et Coursiers est surveillé par la Sentinelle Système et garanti par l'arbitrage automatisé.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {content.conductRules.map((rule) => (
                        <div key={rule.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                              {rule.category}
                            </span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded shrink-0 ${
                              rule.sanctionLevel.includes('Bannissement')
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : rule.sanctionLevel.includes('Suspension')
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            }`}>
                              {rule.sanctionLevel}
                            </span>
                          </div>
                          <p className="text-xs text-white font-medium leading-relaxed">
                            {rule.rule}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono pt-1 border-t border-white/5">
                            ⚡ <strong>Application :</strong> {rule.enforcement}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Pied du Tiroir : Liens pleine page et CGU */}
              <div className="p-5 border-t border-white/10 bg-black/60 z-10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <Link
                  href="/guide"
                  onClick={() => setIsOpen(false)}
                  className="text-xs text-slate-400 hover:text-[#00E5FF] flex items-center gap-1.5 transition-colors"
                >
                  <Maximize2 size={13} />
                  <span>Ouvrir le guide complet (/guide)</span>
                </Link>

                {onOpenTermsModal && (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      onOpenTermsModal();
                    }}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition-all border border-white/10"
                  >
                    <FileText size={12} />
                    <span>Consulter les CGU & Charte</span>
                    <ChevronRight size={12} />
                  </button>
                )}
              </div>

            </div>

          </div>
        )}
      </>
    </ComponentErrorBoundary>
  );
}
