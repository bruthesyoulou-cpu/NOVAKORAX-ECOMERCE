'use client';

import React, { useState } from 'react';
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
  ShieldCheck
} from 'lucide-react';
import { AppSpaceId } from '@/types/help';
import { SPACE_HELP_CONFIG } from '@/config/helpContent';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

interface ContextualHelpDrawerProps {
  spaceId: AppSpaceId;
  variant?: 'icon' | 'badge' | 'button';
  buttonLabel?: string;
  onOpenTermsModal?: () => void;
  className?: string;
}

export default function ContextualHelpDrawer({
  spaceId,
  variant = 'icon',
  buttonLabel = 'Guide & Règles',
  onOpenTermsModal,
  className = '',
}: ContextualHelpDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'steps' | 'practices' | 'rules'>('steps');

  const content = SPACE_HELP_CONFIG[spaceId] || SPACE_HELP_CONFIG.market;

  const renderIcon = (name: string, size = 18) => {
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
        {/* BOUTON DÉCLENCHEUR DISCRET                                */}
        {/* ========================================================= */}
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
            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-white/10 to-white/5 hover:from-[#00E5FF]/20 hover:to-[#FF7A00]/20 text-slate-200 hover:text-white border border-white/10 hover:border-[#00E5FF]/30 flex items-center gap-2 transition-all cursor-pointer shadow-sm ${className}`}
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

            {/* Volet Latéral Haute Couture */}
            <div className="relative w-full max-w-lg bg-[#090D16] border-l border-white/10 shadow-2xl h-full flex flex-col z-10 text-white overflow-hidden animate-slideLeft">
              
              {/* Lueur d'ambiance */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-b from-[#00E5FF]/10 to-transparent blur-3xl pointer-events-none" />

              {/* En-Tête du Tiroir */}
              <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4 z-10 bg-black/30 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                    {renderIcon(content.iconName, 22)}
                  </div>
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 inline-block mb-1">
                      {content.roleBadge}
                    </span>
                    <h3 className="text-base font-black text-white leading-tight">{content.title}</h3>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Barre de navigation des 3 Onglets */}
              <div className="p-3 bg-black/50 border-b border-white/5 flex gap-1 z-10">
                <button
                  onClick={() => setActiveTab('steps')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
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
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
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
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'rules'
                      ? 'bg-gradient-to-r from-rose-500 to-indigo-600 text-white font-black shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <ShieldAlert size={13} />
                  <span>Charte & Respect</span>
                </button>
              </div>

              {/* Contenu Défilant */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 z-10">
                
                {/* ------------------------------------------------------------- */}
                {/* ONGLET 1 : MODE D'EMPLOI                                      */}
                {/* ------------------------------------------------------------- */}
                {activeTab === 'steps' && (
                  <div className="space-y-4 animate-fadeIn">
                    <p className="text-xs text-slate-400 leading-relaxed">{content.subtitle}</p>

                    <div className="space-y-3 pt-2">
                      {content.steps.map((step) => (
                        <div 
                          key={step.stepNumber} 
                          className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#00E5FF]/30 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-black text-xs flex items-center justify-center font-mono">
                                {step.stepNumber}
                              </span>
                              <h4 className="text-xs font-black text-white">{step.title}</h4>
                            </div>
                            {step.badge && (
                              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-white/5 text-cyan-300 border border-white/10">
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

                    {/* FAQ Express */}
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

                {/* ------------------------------------------------------------- */}
                {/* ONGLET 2 : BONNES PRATIQUES                                   */}
                {/* ------------------------------------------------------------- */}
                {activeTab === 'practices' && (
                  <div className="space-y-4 animate-fadeIn">
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Recommandations pour maximiser la sécurité, la rapidité et la satisfaction sur Novakorax.
                    </p>

                    <div className="space-y-3 pt-1">
                      {content.bestPractices.map((bp) => (
                        <div key={bp.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-white flex items-center gap-2">
                              <CheckCircle2 size={14} className="text-amber-400" />
                              {bp.title}
                            </h4>
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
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

                {/* ------------------------------------------------------------- */}
                {/* ONGLET 3 : CHARTE & RESPECT MUTUEL                            */}
                {/* ------------------------------------------------------------- */}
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
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                              {rule.category}
                            </span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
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

              {/* Pied du Tiroir : Lien vers les CGU complètes */}
              <div className="p-5 border-t border-white/10 bg-black/50 z-10 flex items-center justify-between gap-3">
                <div className="text-[10px] text-slate-400 font-mono">
                  Protocole Éthique Novakorax v2.4
                </div>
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
