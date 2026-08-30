'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
  ArrowRight,
  ExternalLink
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

  // Gestion de la touche Échap pour retour instantané
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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

          {/* En-tête de la Modale avec Bouton X Très Visible */}
          <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between gap-4 z-10 bg-black/40 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30 shrink-0">
                <FileText size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black tracking-wider uppercase text-white">
                    Conditions Générales & Charte de Respect
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hidden sm:inline-block">
                    v2.4
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Droits, devoirs et engagements mutuels des Clients, Vendeurs et Coursiers.
                </p>
              </div>
            </div>

            {/* Bouton de Fermeture X Très Visible */}
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 flex items-center justify-center transition-all cursor-pointer shadow-sm hover:scale-105 shrink-0"
              title="Fermer la fenêtre (Échap)"
              aria-label="Fermer la fenêtre"
            >
              <X size={20} />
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
            
            {/* Présentation de la Section */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ShieldCheck size={20} className="text-[#00E5FF] shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-white">{currentSection.title}</h3>
                  <p className="text-xs text-slate-400">{(currentSection as any)?.description || (currentSection as any)?.content}</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-500 shrink-0">
                Mis à jour le {currentSection.lastUpdated}
              </span>
            </div>

            {/* Liste des Articles */}
            <div className="space-y-4">
              {filteredArticles.map((article, index) => (
                <div 
                  key={`${currentSection.id}-${article.articleNumber}-${index}`}
                  className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-[#00E5FF]/30 transition-all space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#00E5FF]/10 text-[#00E5FF] font-mono font-bold text-xs border border-[#00E5FF]/20">
                      {article.articleNumber}
                    </span>
                    <h4 className="text-xs sm:text-sm font-black text-white">{article.title}</h4>
                  </div>
                  
                  <div className="space-y-1.5 pl-2 text-xs text-slate-300 leading-relaxed">
                    {article.content.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              ))}

              {filteredArticles.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-xs italic">
                  Aucun article ne correspond à votre recherche "{searchQuery}".
                </div>
              )}
            </div>

          </div>

          {/* Pied de la Modale avec Lien Pleine Page et Bouton Fermer */}
          <div className="p-4 sm:p-5 border-t border-white/10 bg-black/60 z-10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
              <Lock size={13} className="text-emerald-400" />
              <span>Contrat opposable sous le droit OHADA / international</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <Link
                href="/terms"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 hover:text-white border border-white/10 flex items-center gap-1.5 transition-all"
              >
                <ExternalLink size={13} />
                <span>Ouvrir en pleine page</span>
              </Link>

              <button
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
              >
                Fermer (X)
              </button>
            </div>
          </div>

        </div>

      </div>
    </ComponentErrorBoundary>
  );
}
