'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  X, 
  ArrowLeft, 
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
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { SPACE_HELP_CONFIG } from '@/config/helpContent';
import { AppSpaceId } from '@/types/help';

export default function GuidePage() {
  const router = useRouter();
  const [selectedSpace, setSelectedSpace] = useState<AppSpaceId>('market');
  const [activeTab, setActiveTab] = useState<'steps' | 'practices' | 'rules'>('steps');

  const content = SPACE_HELP_CONFIG[selectedSpace] || SPACE_HELP_CONFIG.market;

  const spacesList: { id: AppSpaceId; label: string; icon: string }[] = [
    { id: 'market', label: '🛍️ Acheteur / Market', icon: 'ShoppingBag' },
    { id: 'vendor', label: '🏪 Vendeur Pro', icon: 'Store' },
    { id: 'courier', label: '🛵 Livreur Terrain', icon: 'Truck' },
    { id: 'profile', label: '👤 Dressing & NFC', icon: 'User' },
    { id: 'fht', label: '💖 Fondation FHT', icon: 'Heart' },
    { id: 'admin', label: '🛡️ Administration', icon: 'ShieldCheck' },
  ];

  const handleReturn = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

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
    <div className="min-h-screen w-full bg-[#090D16] text-white flex flex-col selection:bg-[#00E5FF] selection:text-black">
      
      {/* Barre Supérieure avec Bouton RETOUR & X */}
      <header className="sticky top-0 z-50 w-full bg-[#090D16]/90 backdrop-blur-2xl border-b border-white/10 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={handleReturn}
            className="p-2 sm:px-3.5 sm:py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white flex items-center gap-2 text-xs font-bold transition-all cursor-pointer group"
            title="Revenir à l'écran précédent"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            <span className="hidden sm:inline">Retour</span>
          </button>
          <div className="h-5 w-px bg-white/10 hidden sm:block" />
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-[#00E5FF]" />
            <h1 className="text-xs sm:text-sm font-black uppercase tracking-widest text-white">
              Centre de Guides & Documentation Novakorax
            </h1>
          </div>
        </div>

        {/* Bouton de Fermeture X Proéminent */}
        <button
          onClick={handleReturn}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center transition-all cursor-pointer shadow-sm hover:scale-105"
          title="Fermer et retourner à l'application (X)"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>
      </header>

      {/* Contenu Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8 md:p-12 space-y-8">
        
        {/* En-Tête du Guide Actif */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 backdrop-blur-xl relative overflow-hidden space-y-3">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-b from-[#00E5FF]/10 to-transparent blur-3xl pointer-events-none" />
          
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20">
              {content.roleBadge}
            </span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black uppercase tracking-wider text-white">
            {content.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            {content.subtitle}
          </p>
        </div>

        {/* Sélecteur d'Espace de Guide */}
        <div className="flex p-1 rounded-2xl bg-black/50 border border-white/10 gap-1 overflow-x-auto">
          {spacesList.map((space) => (
            <button
              key={space.id}
              onClick={() => setSelectedSpace(space.id)}
              className={`flex-1 sm:flex-initial py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedSpace === space.id
                  ? 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {space.label}
            </button>
          ))}
        </div>

        {/* Onglets : Mode d'Emploi | Bonnes Pratiques | Charte */}
        <div className="flex p-1 bg-black/40 rounded-2xl border border-white/10 gap-1 max-w-md">
          <button
            onClick={() => setActiveTab('steps')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'steps' ? 'bg-[#00E5FF] text-slate-950 font-black shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen size={14} /> Mode d'Emploi
          </button>
          <button
            onClick={() => setActiveTab('practices')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'practices' ? 'bg-[#FF7A00] text-slate-950 font-black shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles size={14} /> Bonnes Pratiques
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'rules' ? 'bg-rose-600 text-white font-black shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert size={14} /> Charte
          </button>
        </div>

        {/* Section 1 : Étapes du Mode d'Emploi */}
        {activeTab === 'steps' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.steps.map((step) => (
                <div 
                  key={step.stepNumber} 
                  className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-[#00E5FF]/40 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-black text-sm flex items-center justify-center font-mono shrink-0">
                        {step.stepNumber}
                      </span>
                      <h3 className="text-sm font-bold text-white">{step.title}</h3>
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

            {/* Questions fréquentes */}
            {content.quickFaq.length > 0 && (
              <div className="pt-6 space-y-4">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">Questions Fréquentes</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {content.quickFaq.map((faq, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <p className="text-xs font-bold text-white flex items-center gap-2">
                        <span className="text-[#FF7A00] font-black">Q.</span> {faq.question}
                      </p>
                      <p className="text-xs text-slate-400 leading-relaxed pl-5">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section 2 : Bonnes Pratiques */}
        {activeTab === 'practices' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.bestPractices.map((bp) => (
                <div key={bp.id} className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-amber-400 shrink-0" />
                      <span>{bp.title}</span>
                    </h3>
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

        {/* Section 3 : Charte et Sanctions */}
        {activeTab === 'rules' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/30 space-y-2">
              <div className="flex items-center gap-2 text-rose-300 font-black text-sm uppercase">
                <ShieldAlert size={18} /> Charte de Conduite & Sanctions
              </div>
              <p className="text-xs sm:text-sm text-rose-200 leading-relaxed">
                Toute infraction aux engagements de sécurité et de respect entraîne l'application immédiate des sanctions automatisées.
              </p>
            </div>

            <div className="space-y-3">
              {content.conductRules.map((rule) => (
                <div key={rule.id} className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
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

        {/* Barre de retour et bas de page */}
        <div className="p-6 rounded-3xl bg-black/40 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400">
            Besoin d'aide juridique complémentaire ? Consultez nos <a href="/terms" className="text-[#00E5FF] underline font-bold">Conditions Générales complètes</a>.
          </div>
          <button
            onClick={handleReturn}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer shrink-0"
          >
            Fermer et retourner à l'application
          </button>
        </div>

      </main>

      <footer className="w-full border-t border-white/5 py-6 text-center text-xs text-slate-500 font-mono">
        NOVAKORAX DOCUMENTATION HUB • TOUS DROITS RÉSERVÉS
      </footer>

    </div>
  );
}
