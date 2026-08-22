'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  X, 
  ArrowLeft, 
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
  Sparkles,
  Heart,
  Scale
} from 'lucide-react';
import { LEGAL_TERMS_SECTIONS } from '@/config/helpContent';
import { UserRole } from '@/types/help';

export default function TermsPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
  const [searchQuery, setSearchQuery] = useState('');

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
      case 'vendor': return <Store size={16} />;
      case 'courier': return <Truck size={16} />;
      default: return <ShoppingBag size={16} />;
    }
  };

  const handleReturn = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#090D16] text-white flex flex-col selection:bg-[#00E5FF] selection:text-black">
      
      {/* Barre Supérieure Fixe avec Bouton RETOUR EN FORME DE X */}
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
            <Scale size={18} className="text-[#00E5FF]" />
            <h1 className="text-xs sm:text-sm font-black uppercase tracking-widest text-white">
              CGU & Charte Tripartite Novakorax
            </h1>
          </div>
        </div>

        {/* Grand bouton de fermeture X visible */}
        <button
          onClick={handleReturn}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center transition-all cursor-pointer shadow-sm hover:scale-105"
          title="Fermer et retourner à l'application (X)"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>
      </header>

      {/* Contenu Principal Pleine Page */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8 md:p-12 space-y-8">
        
        {/* Bannière d'Introduction */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 backdrop-blur-xl relative overflow-hidden space-y-3">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-b from-[#00E5FF]/10 to-transparent blur-3xl pointer-events-none" />
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#00E5FF]">
            <Sparkles size={14} /> STANDARD ÉTHIQUE & JURIDIQUE OFFICIEL
          </div>
          <h2 className="text-xl sm:text-3xl font-black uppercase tracking-wider text-white">
            Conditions Générales d'Utilisation & Charte de Respect
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            Consultez les règles officielles régissant l'écosystème Novakorax : protection des paiements sous séquestre, authenticité des puces physiques NFC, engagement des vendeurs 24/48h, sécurité des coursiers et rétrocession 2% à la Fondation FHT.
          </p>
        </div>

        {/* Barre de navigation par Rôle & Moteur de Recherche */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Sélecteur de Rôle */}
          <div className="flex p-1 rounded-2xl bg-black/50 border border-white/10 gap-1 overflow-x-auto">
            {LEGAL_TERMS_SECTIONS.map((section) => (
              <button
                key={section.role}
                onClick={() => setSelectedRole(section.role)}
                className={`flex-1 sm:flex-initial py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
                  selectedRole === section.role
                    ? 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {renderRoleIcon(section.role)}
                <span>{section.title}</span>
              </button>
            ))}
          </div>

          {/* Recherche d'Articles */}
          <div className="relative min-w-[280px]">
            <Search className="absolute left-3.5 top-3.5 text-slate-400" size={15} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un article ou un mot-clé..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
            />
          </div>
        </div>

        {/* Liste des Articles du Rôle Sélectionné */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-mono text-slate-400">
              {filteredArticles.length} article(s) trouvé(s) pour la section <b>{currentSection.title}</b>
            </span>
            <span className="text-[10px] font-mono text-[#00E5FF]">
              Mis à jour le {currentSection.lastUpdated}
            </span>
          </div>

          <div className="space-y-4">
            {filteredArticles.map((article, index) => (
              <div 
                key={`${currentSection.id}-${article.articleNumber}-${index}`}
                className="p-5 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-[#00E5FF]/30 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-2.5 py-1 rounded-lg bg-[#00E5FF]/10 text-[#00E5FF] font-mono font-black text-xs border border-[#00E5FF]/20">
                      {article.articleNumber}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-white">
                      {article.title}
                    </h3>
                  </div>
                </div>

                <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed pl-1 sm:pl-2">
                  {article.content.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            ))}

            {filteredArticles.length === 0 && (
              <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center space-y-2">
                <p className="text-sm text-slate-400">Aucun article ne correspond à votre recherche.</p>
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-[#00E5FF] underline font-bold cursor-pointer"
                >
                  Effacer la recherche
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Cadre de Sécurité & Arbitrage */}
        <div className="p-6 rounded-3xl bg-black/40 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <Lock size={20} className="text-emerald-400 shrink-0" />
            <p>
              Toutes les transactions sont sécurisées par cryptographie SHA-256 et arbitrées automatiquement par le protocole Novakorax.
            </p>
          </div>
          <button
            onClick={handleReturn}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all cursor-pointer shrink-0"
          >
            Fermer et retourner
          </button>
        </div>

      </main>

      {/* Footer de la Page CGU */}
      <footer className="w-full border-t border-white/5 py-6 text-center text-xs text-slate-500 font-mono">
        NOVAKORAX STREETWEAR ECOSYSTEM • CGU OFFICIELLES • DAKAR - ABIDJAN - PARIS
      </footer>

    </div>
  );
}
