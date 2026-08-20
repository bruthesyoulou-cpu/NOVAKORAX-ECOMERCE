'use client';
import AiRecommendations from './ai-features/AiRecommendations';
import LiveCollectionStream from './ai-features/LiveCollectionStream';
import VirtualTryOnAR from './ai-features/VirtualTryOnAR';
import ShareSmartCartModal from './shared/ShareSmartCartModal';
import SmartSearchBar from './ai-features/SmartSearchBar';
import { useState } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Store, Video, Heart, ArrowLeft, Bot, Sparkles, Radio, Glasses, Search, Camera, Bell } from 'lucide-react';
import StoreFrontView from './official/StoreFrontView';
import VendorDashboard from './pro/VendorDashboard';
import MultimediaFeed from './social/MultimediaFeed';
import FavoritesView from './shared/FavoritesView';

// Import du module de recherche visuelle par photo (IA) pour les clients du Market
import VisualSearchHub from './VisualSearchHub';

// Import de la Boîte de Réception - Notifications & Messages (Client)
import NotificationInboxCenter from './notifications/NotificationInboxCenter';

type MarketHubProps = {
  isDarkMode: boolean;
  onBackToHome: () => void;
};

export default function MarketHub({ isDarkMode, onBackToHome }: MarketHubProps) {
  const [activeTab, setActiveTab] = useState<'official' | 'pro' | 'media' | 'favorites' | 'ai-recs' | 'live-stream' | 'ar-try' | 'visual-search' | 'inbox'>('official');
  const [isSmartCartOpen, setIsSmartCartOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  return (
    <div className="space-y-6 animate-fadeIn w-full max-w-6xl mx-auto py-4 px-2">
      
      {/* Modale du Panier Intelligent Partagé */}
      <ShareSmartCartModal 
        isOpen={isSmartCartOpen} 
        onClose={() => setIsSmartCartOpen(false)} 
        isDarkMode={isDarkMode} 
      />

      {/* Modale de la Barre de Recherche Intelligente (Overlay) */}
      <SmartSearchBar 
        isDarkMode={isDarkMode}
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onAddToCart={(item) => toast.success(`✨ "${item.name}" ajouté au Panier IA !`)}
        onAddToFavorites={(item) => toast.success(`❤️ "${item.name}" ajouté aux favoris !`)}
      />

      {/* En-tête du Market */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Store size={26} />
          </div>
          <div>
            <h2 className="text-xl font-black uppercase tracking-wider text-white">
              Espace Market NOVAKORAX
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bot size={13} className="text-[#00E5FF]" /> Gouvernance IA Master & IA Theresa Actives
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => { setActiveTab('inbox'); toast.info("Affichage : Boîte de réception notifications"); }}
            className="text-xs px-3.5 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-black cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.2)] flex items-center gap-2 hover:bg-cyan-500/30 transition-all relative"
          >
            <Bell size={15} />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
          </button>

          <button 
            onClick={() => setIsSearchOpen(true)}
            className="text-xs px-4 py-2.5 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-black cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.2)] flex items-center gap-2 hover:bg-[#00E5FF]/30 transition-all"
          >
            <Search size={15} /> Recherche IA
          </button>

          <button 
            onClick={() => setIsSmartCartOpen(true)}
            className="text-xs px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2 hover:opacity-90 transition-all"
          >
            <ShoppingBag size={15} /> Panier
          </button>
          
          <button 
            onClick={onBackToHome}
            className="text-xs px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer font-bold transition-all text-white flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Retour au Hub
          </button>
        </div>
      </div>

      {/* Barre de navigation publique épurée */}
      <div className="flex flex-wrap p-1.5 rounded-2xl bg-black/40 border border-white/10 max-w-6xl mx-auto gap-1">
        <button
          onClick={() => { setActiveTab('official'); toast.info("Affichage : Boutique Officielle"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'official' ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShoppingBag size={13} /> Officiel
        </button>

        <button
          onClick={() => { setActiveTab('pro'); toast.info("Affichage : Marketplace Pro"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'pro' ? 'bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(255,122,0,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Store size={13} /> Pro
        </button>

        <button
          onClick={() => { setActiveTab('media'); toast.info("Affichage : Fil Social Multimédia"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'media' ? 'bg-gradient-to-r from-[#00E5FF] via-purple-500 to-[#FF7A00] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Video size={13} /> Fil Social
        </button>

        <button
          onClick={() => { setActiveTab('favorites'); toast.info("Affichage : Mes Favoris"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'favorites' ? 'bg-gradient-to-r from-rose-500 to-[#FF7A00] text-slate-950 shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Heart size={13} fill="currentColor" /> Favoris
        </button>

        <button
          onClick={() => { setActiveTab('inbox'); toast.info("Affichage : Boîte de réception & Suivis"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'inbox' ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Bell size={13} /> Inbox
        </button>

        <button
          onClick={() => { setActiveTab('ai-recs'); toast.info("Affichage : Recommandations IA"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'ai-recs' ? 'bg-gradient-to-r from-purple-400 to-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles size={13} /> Recom.
        </button>

        <button
          onClick={() => { setActiveTab('live-stream'); toast.info("Affichage : Live Collection Stream"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'live-stream' ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Radio size={13} /> Live
        </button>

        <button
          onClick={() => { setActiveTab('visual-search'); toast.info("Affichage : Recherche Visuelle IA"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'visual-search' ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_15px_rgba(236,72,153,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Camera size={13} /> Visuel IA
        </button>

        <button
          onClick={() => { setActiveTab('ar-try'); toast.info("Affichage : Cabine AR / VR"); }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'ar-try' ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Glasses size={13} /> AR 3D
        </button>
      </div>

      {/* Rendu dynamique du contenu purement public */}
      <div className="pt-2">
        {activeTab === 'official' && (
          <StoreFrontView 
            isDarkMode={isDarkMode} 
            storeName="Novakorax Official Flagship" 
            isOfficial={true} 
          />
        )}
        {activeTab === 'pro' && (
          <VendorDashboard 
            isDarkMode={isDarkMode} 
            onAddToCart={(item) => toast.success(`✨ "${item.name}" ajouté au Panier IA !`)} 
            onNavigateToCard={(card) => setActiveTab(card as any)}
          />
        )}
        {activeTab === 'media' && <MultimediaFeed isDarkMode={isDarkMode} />}
        {activeTab === 'favorites' && <FavoritesView isDarkMode={isDarkMode} />}
        {activeTab === 'inbox' && <NotificationInboxCenter isDarkMode={isDarkMode} userRole="client" />}
        {activeTab === 'ai-recs' && (
          <AiRecommendations 
            isDarkMode={isDarkMode} 
            onAddToCart={(item) => toast.success(`✨ "${item.name}" ajouté au Panier IA !`)} 
          />
        )}
        {activeTab === 'live-stream' && (
          <LiveCollectionStream 
            isDarkMode={isDarkMode} 
            onAddToCart={(item) => toast.success(`✨ "${item.name}" ajouté au Panier IA !`)} 
          />
        )}
        {activeTab === 'visual-search' && <VisualSearchHub isDarkMode={isDarkMode} />}
        {activeTab === 'ar-try' && <VirtualTryOnAR isDarkMode={isDarkMode} />}
      </div>

    </div>
  );
}