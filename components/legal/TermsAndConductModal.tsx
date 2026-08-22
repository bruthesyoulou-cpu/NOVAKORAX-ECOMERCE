'use client';

import React, { useState } from 'react';
import { 
  X, 
  FileText, 
  ShieldCheck, 
  ShoppingBag, 
  Store, 
  Truck, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Download,
  Lock,
  ArrowRight
} from 'lucide-react';
import { LEGAL_TERMS_SECTIONS } from '@/config/helpContent';
import { UserRole } from '@/types/help';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

interface TermsAndConductModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: UserRole;
}

export default function TermsAndConductModal({
  isOpen,
  onClose,
  initialRole = 'customer',
}: TermsAndConductModalProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const currentSection = LEGAL_TERMS_SECTIONS.find(s => s.role === selectedRole) || LEGAL_TERMS_SECTIONS[0];

  const filteredArticles = currentSection.articles.filter(article => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchesTitle = article.title.toLowerCase().includes(q);
    const matchesNumber = article.articleNumber.toLowerCase().includes(q);
    const matchesContent = article.content.some(c => c.toLowerCase().includes(q));
    return matchesTitle || matchesNumber || matchesContent;
  });

  const renderRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'vendor': return <Store size={15} />;
      case 'courier': return <Truck size={15} />;
      default: return <ShoppingBag size={15} />;
    }
  };

  return (
    <ComponentErrorBoundary fallbackTitle="Erreur d'affichage des CGU & Charte">
      <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6 md:p-10 animate-fadeIn">
        
        {/* Backdrop sombre */}
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        />

        {/* Boîte Modale Pleine Largeur Responsive */}
        <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#090D16] border border-white/10 rounded-3xl shadow-2xl flex flex-col z-10 text-white overflow-hidden animate-scaleUp">
          
          {/* Lueur d'ambiance */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-gradient-to-b from-[#00E5FF]/10 to-transparent blur-3xl pointer-events-none" />

          {/* En-tête de la Modale */}
          <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4 z-10 bg-black/40 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                <FileText size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black tracking-wider uppercase text-white">
                    Conditions Générales & Charte de Respect
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hidden sm:inline-block">
                    Standard Tripartite v2.4
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Droits, devoirs et engagements mutuels des Clients, Vendeurs et Coursiers.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Sélecteur de Rôles & Barre de Recherche */}
          <div className="p-4 bg-black/60 border-b border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 z-10">
            {/* Onglets par Rôle */}
            <div className="flex p-1 rounded-2xl bg-black/50 border border-white/10 gap-1 w-full sm:w-auto">
              {LEGAL_TERMS_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => {
                    setSelectedRole(sec.role);
                    setSearchQuery('');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 flex-1 sm:flex-initial justify-center ${
                    selectedRole === sec.role
                      ? 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {renderRoleIcon(sec.role)}
                  <span>{sec.roleLabel}</span>
                </button>
              ))}
            </div>

            {/* Champ de Recherche d'Articles */}
            <div className="relative w-full sm:w-64">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un article..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-500 focus:border-[#00E5FF] outline-none font-mono"
              />
            </div>
          </div>

          {/* Contenu Défilant des Articles */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 z-10">
            
            {/* Résumé de la section */}
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] shrink-0">
                <Lock size={16} />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-white">{currentSection.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{currentSection.summary}</p>
                <span className="text-[10px] text-slate-500 font-mono block pt-1">
                  Dernière révision officielle : {currentSection.lastUpdated}
                </span>
              </div>
            </div>

            {/* Liste des Articles */}
            <div className="space-y-4">
              {filteredArticles.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs font-mono">
                  Aucun article ne correspond à votre recherche "{searchQuery}".
                </div>
              ) : (
                filteredArticles.map((art) => (
                  <div 
                    key={art.articleNumber}
                    className="p-5 rounded-2xl bg-black/40 border border-white/10 hover:border-white/20 transition-all space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#00E5FF]/20 text-[#00E5FF] font-mono font-black text-xs border border-[#00E5FF]/30">
                        {art.articleNumber}
                      </span>
                      <h3 className="text-sm font-bold text-white">{art.title}</h3>
                    </div>

                    <div className="space-y-2 text-xs text-slate-300 leading-relaxed pl-1">
                      {art.content.map((paragraph, pIdx) => (
                        <p key={pIdx} className="flex items-start gap-2">
                          <span className="text-[#FF7A00] shrink-0 mt-0.5">•</span>
                          <span>{paragraph}</span>
                        </p>
                      ))}
                    </div>

                    {art.importantNotice && (
                      <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-xs text-rose-200 flex items-start gap-2">
                        <AlertTriangle size={14} className="text-rose-400 shrink-0 mt-0.5" />
                        <span><strong>Règle Impérative :</strong> {art.importantNotice}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

          </div>

          {/* Pied de la Modale */}
          <div className="p-5 border-t border-white/10 bg-black/50 z-10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[10px] text-slate-400 font-mono text-center sm:text-left">
              En utilisant Novakorax, vous acceptez sans réserve ces conditions et le protocole de respect tripartite.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-md w-full sm:w-auto text-center"
            >
              J'ai Compris & J'Accepte
            </button>
          </div>

        </div>

      </div>
    </ComponentErrorBoundary>
  );
}
