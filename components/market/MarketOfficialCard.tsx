'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { 
  ShoppingBag, 
  Sparkles, 
  Shirt, 
  Search, 
  ArrowRight, 
  Tag, 
  ShieldCheck, 
  Zap, 
  Package, 
  Layers, 
  Bot,
  Flame,
  Camera,
  CreditCard,
  Truck
} from 'lucide-react';

type MarketOfficialCardProps = {
  isDarkMode: boolean;
  onOpenCatalog?: () => void;
  onOpenSmartCart?: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function MarketOfficialCard({
  isDarkMode,
  onOpenCatalog,
  onOpenSmartCart,
  onNavigateToSection
}: MarketOfficialCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative overflow-hidden rounded-3xl border p-6 md:p-8 transition-all duration-500 shadow-2xl ${
        isDarkMode 
          ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 hover:border-[#00E5FF] text-white' 
          : 'bg-white/95 border-[#FF7A00]/40 hover:border-[#FF7A00] text-slate-900'
      }`}
    >
      {/* Texture Textile Animée en Arrière-plan (Effet Tissage & Filigrane) */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#00E5FF_1px,transparent_1px)] [background-size:16px_16px] animate-pulse" />
      
      {/* Halos de Lumière Dynamiques */}
      <div className={`absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
        isHovered ? 'bg-[#00E5FF]/30 scale-125' : 'bg-[#00E5FF]/10'
      }`} />
      <div className={`absolute -bottom-24 -left-24 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
        isHovered ? 'bg-[#FF7A00]/30 scale-125' : 'bg-[#FF7A00]/10'
      }`} />

      {/* Contenu Principal */}
      <div className="relative z-10 space-y-6">
        
        {/* En-tête : Badges & Statut IA */}
        <div className="flex flex-wrap justify-between items-center gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 shadow-[0_0_12px_rgba(0,229,255,0.4)] flex items-center gap-1.5">
              <Flame size={12} className="animate-bounce" /> Boutique Officielle
            </span>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-white/10 text-slate-300 border border-white/10 flex items-center gap-1">
              <Shirt size={12} className="text-[#00E5FF]" /> Streetwear Drop #04
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#00E5FF] bg-[#00E5FF]/10 px-3 py-1 rounded-full border border-[#00E5FF]/30">
            <Bot size={13} className="animate-spin-slow" />
            <span>IA Master Heaven Terrence Active</span>
          </div>
        </div>

        {/* Titre & Description Textile */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30 shadow-lg">
              <ShoppingBag size={28} />
            </div>
            <div>
              <h3 className="text-2xl font-black uppercase tracking-wider bg-gradient-to-r from-white via-[#00E5FF] to-[#FF7A00] bg-clip-text text-transparent">
                Market Novakorax
              </h3>
              <div className="flex flex-col gap-1">
                <p className="text-xs text-slate-400 font-medium">
                  Collection Textile & Accessoires Officiels • Design Exclusif
                </p>
                <span className="text-[10px] text-[#00E5FF] font-mono font-bold">
                  🏷️ Puce NFC & Certificat Numérique Inclus
                </span>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed pt-1">
            Explorez les pièces textiles certifiées Novakorax (hoodies oversize, t-shirts, casquettes et créations digitales). Profitez du panier trié par IA et de l'essayage en réalité augmentée.
          </p>
        </div>

        {/* Mises en avant & Fonctionnalités clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-2xl border border-white/10 bg-black/20 hover:border-[#00E5FF]/40 transition-all space-y-1">
            <div className="flex items-center gap-1.5 text-[#00E5FF]">
              <Shirt size={14} />
              <span className="text-[11px] font-bold">Textile Premium</span>
            </div>
            <p className="text-[10px] text-slate-400">Cotons lourds & sérigraphie haute précision</p>
          </div>

          <div className="p-3 rounded-2xl border border-white/10 bg-black/20 hover:border-[#FF7A00]/40 transition-all space-y-1">
            <div className="flex items-center gap-1.5 text-[#FF7A00]">
              <Camera size={14} />
              <span className="text-[11px] font-bold">Essayage AR</span>
            </div>
            <p className="text-[10px] text-slate-400">Essayez vos hoodies en réalité augmentée</p>
          </div>

          <div className="p-3 rounded-2xl border border-white/10 bg-black/20 hover:border-[#00E5FF]/40 transition-all space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <Zap size={14} />
              <span className="text-[11px] font-bold">Panier IA</span>
            </div>
            <p className="text-[10px] text-slate-400">Tri automatique & recommandations</p>
          </div>

          <div className="p-3 rounded-2xl border border-white/10 bg-black/20 hover:border-[#FF7A00]/40 transition-all space-y-1">
            <div className="flex items-center gap-1.5 text-purple-400">
              <ShieldCheck size={14} />
              <span className="text-[11px] font-bold">Traçabilité QR</span>
            </div>
            <p className="text-[10px] text-slate-400">Authenticité & suivi de livraison sécurisé</p>
          </div>
        </div>

        {/* Actions Principales */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            onClick={() => {
              if (onOpenCatalog) onOpenCatalog();
              toast.success("Ouverture du catalogue officiel Novakorax...");
            }}
            className="w-full sm:w-auto flex-1 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag size={16} />
            <span>Explorer le Catalogue Officiel</span>
            <ArrowRight size={14} />
          </button>

          <button
            onClick={() => {
              if (onOpenSmartCart) onOpenSmartCart();
              toast.info("Ouverture du Panier Intelligent...");
            }}
            className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
          >
            <Package size={16} className="text-[#00E5FF]" />
            <span>Panier Intelligent</span>
          </button>
        </div>

        {/* Passerelles vers les Cartes Connectées */}
        <div className="border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="font-mono text-[10px] text-[#00E5FF] uppercase font-bold">Passerelles Rapides :</span>
          
          <div className="flex flex-wrap gap-2">
            {onNavigateToSection && (
              <>
                <button 
                  onClick={() => { onNavigateToSection(4); toast.info("Redirection vers Paiement & Fidélité"); }}
                  className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer bg-white/5 px-2.5 py-1 rounded-lg border border-white/5"
                >
                  <CreditCard size={12} className="text-[#00E5FF]" /> Fidélité
                </button>

                <button 
                  onClick={() => { onNavigateToSection(6); toast.info("Redirection vers la Livraison"); }}
                  className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer bg-white/5 px-2.5 py-1 rounded-lg border border-white/5"
                >
                  <Truck size={12} className="text-emerald-400" /> Suivi QR
                </button>

                <button 
                  onClick={() => { onNavigateToSection(2); toast.info("Redirection vers l'IA KATH"); }}
                  className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer bg-white/5 px-2.5 py-1 rounded-lg border border-white/5"
                >
                  <Sparkles size={12} className="text-[#FF7A00]" /> IA Conseillère
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}