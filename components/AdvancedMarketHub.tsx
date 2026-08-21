'use client';

import { useState } from 'react';
import { Share2, ShoppingCart, Gift, Bot, Gamepad2, WifiOff, Sparkles, Layers } from 'lucide-react';

// Importation des 6 modules du dossier advanced
import SharedWishlist from './market/advanced/SharedWishlist';
import CollaborativeCart from './market/advanced/CollaborativeCart';
import GiftMode from './market/advanced/GiftMode';
import AIEmotionShop from './market/advanced/AIEmotionShop';
import GamifiedMarket from './market/advanced/GamifiedMarket';
import OfflineSyncCart from './market/advanced/OfflineSyncCart';

// Imports de Résilience
import { usePlatformModuleControl } from '@/hooks/usePlatformModuleControl';
import AppErrorBoundary, { CartFallbackView } from '@/components/ui/AppErrorBoundary';

type AdvancedMarketHubProps = {
  isDarkMode: boolean;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

export default function AdvancedMarketHub({ isDarkMode, onAddToCart }: AdvancedMarketHubProps) {
  const [activeModule, setActiveModule] = useState<'wishlist' | 'cart' | 'gift' | 'emotion' | 'game' | 'offline'>('wishlist');
  const { isModuleActive } = usePlatformModuleControl();

  const modules = [
    { id: 'wishlist', label: 'Wishlist Partagée', icon: Share2, desc: 'Favoris en réseau' },
    { id: 'cart', label: 'Panier Collaboratif', icon: ShoppingCart, desc: 'Achats groupés' },
    { id: 'gift', label: 'Mode Cadeau', icon: Gift, desc: 'Emballage & Messages' },
    { id: 'emotion', label: 'Assistant IA Émotionnel', icon: Bot, desc: 'Recommandations contextuelles' },
    { id: 'game', label: 'Marketplace Gamifié', icon: Gamepad2, desc: 'Mini-jeux & Coins' },
    { id: 'offline', label: 'Mode Offline & Sync', icon: WifiOff, desc: 'Stockage local & Synchro' },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-fadeIn pb-16 text-white">
      
      {/* En-tête Principal du Hub Avancé */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Layers size={30} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black uppercase tracking-wider">Novakorax Market - Hub Avancé & Social</h2>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] uppercase">
                Modules Actifs ✓
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Gérez l'ensemble des fonctionnalités intelligentes, interactives et sociales de votre écosystème e-commerce.
            </p>
          </div>
        </div>
      </div>

      {/* Barre de Navigation des Modules Avancés */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {modules.map((mod) => {
          const Icon = mod.icon;
          const isActive = activeModule === mod.id;
          return (
            <button
              key={mod.id}
              onClick={() => setActiveModule(mod.id as any)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-2 flex flex-col justify-between ${
                isActive
                  ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.3)] scale-[1.02]'
                  : 'bg-black/80 border-white/10 hover:border-white/30 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon size={20} className={isActive ? 'text-[#00E5FF]' : 'text-slate-400'} />
                {isActive && <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse" />}
              </div>
              <div className="space-y-0.5">
                <h5 className="text-xs font-black text-white leading-snug">{mod.label}</h5>
                <p className="text-[10px] text-slate-400 truncate">{mod.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Affichage Dynamique du Module Sélectionné */}
      <div className="pt-4">
        {activeModule === 'wishlist' && <SharedWishlist isDarkMode={isDarkMode} onAddToCart={onAddToCart} />}
        {activeModule === 'cart' && (
          <AppErrorBoundary fallback={<CartFallbackView />}>
            {isModuleActive('collaborative_cart') ? (
              <CollaborativeCart isDarkMode={isDarkMode} />
            ) : (
              <CartFallbackView />
            )}
          </AppErrorBoundary>
        )}
        {activeModule === 'gift' && <GiftMode isDarkMode={isDarkMode} />}
        {activeModule === 'emotion' && <AIEmotionShop isDarkMode={isDarkMode} onAddToCart={onAddToCart} />}
        {activeModule === 'game' && <GamifiedMarket isDarkMode={isDarkMode} />}
        {activeModule === 'offline' && <OfflineSyncCart isDarkMode={isDarkMode} />}
      </div>

    </div>
  );
}