'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { 
  Store, 
  Sparkles, 
  ShieldCheck, 
  TrendingUp, 
  ArrowRight, 
  Users, 
  DollarSign, 
  Layers, 
  Bot,
  Flame,
  PackageCheck,
  BarChart3,
  Settings
} from 'lucide-react';

type MarketProCardProps = {
  isDarkMode: boolean;
  onOpenVendorDashboard?: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function MarketProCard({
  isDarkMode,
  onOpenVendorDashboard,
  onNavigateToSection
}: MarketProCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative overflow-hidden rounded-3xl border p-6 md:p-8 transition-all duration-500 shadow-2xl ${
        isDarkMode 
          ? 'bg-[#0A1F44]/90 border-[#FF7A00]/40 hover:border-[#FF7A00] text-white' 
          : 'bg-white/95 border-[#00E5FF]/40 hover:border-[#00E5FF] text-slate-900'
      }`}
    >
      {/* Texture Textile Animée en Arrière-plan (Effet Maillage Pro) */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#FF7A00_1px,transparent_1px)] [background-size:16px_16px] animate-pulse" />
      
      {/* Halos de Lumière Dynamiques */}
      <div className={`absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
        isHovered ? 'bg-[#FF7A00]/30 scale-125' : 'bg-[#FF7A00]/10'
      }`} />
      <div className={`absolute -bottom-24 -left-24 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
        isHovered ? 'bg-[#00E5FF]/30 scale-125' : 'bg-[#00E5FF]/10'
      }`} />

      {/* Contenu Principal */}
      <div className="relative z-10 space-y-6">
        
        {/* En-tête : Badges & Statut Pro */}
        <div className="flex flex-wrap justify-between items-center gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 shadow-[0_0_12px_rgba(255,122,0,0.4)] flex items-center gap-1.5">
              <Store size={12} className="animate-bounce" /> Market Pro
            </span>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-white/10 text-slate-300 border border-white/10 flex items-center gap-1">
              <ShieldCheck size={12} className="text-[#FF7A00]" /> Vendeurs Approuvés
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#FF7A00] bg-[#FF7A00]/10 px-3 py-1 rounded-full border border-[#FF7A00]/30">
            <Bot size={13} className="animate-spin-slow" />
            <span>Anti-Fraude IA Actif</span>
          </div>
        </div>

        {/* Titre & Description Pro */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30 shadow-lg">
              <Store size={28} />
            </div>
            <div>
              <h3 className="text-2xl font-black uppercase tracking-wider bg-gradient-to-r from-white via-[#FF7A00] to-[#00E5FF] bg-clip-text text-transparent">
                Novakorax Market Pro
              </h3>
              <div className="flex flex-col gap-1">
                <p className="text-xs text-slate-400 font-medium">
                  Marketplace Indépendante • Gestion Multi-Boutiques & Stocks en Direct
                </p>
                <span className="text-[10px] text-[#FF7A00] font-mono font-bold">
                  🏷️ Puce NFC & Certificat Numérique Inclus
                </span>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed pt-1">
            Plateforme dédiée aux créateurs et marchands approuvés. Gérez vos catalogues streetwear, suivez vos performances en temps réel, bénéficiez de l'arbitrage IA et profitez d'une visibilité maximale sur l'écosystème.
          </p>
        </div>

        {/* Mises en avant & Fonctionnalités Pro */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-2xl border border-white/10 bg-black/20 hover:border-[#FF7A00]/40 transition-all space-y-1">
            <div className="flex items-center gap-1.5 text-[#FF7A00]">
              <PackageCheck size={14} />
              <span className="text-[11px] font-bold">Stocks en Direct</span>
            </div>
            <p className="text-[10px] text-slate-400">Alertes proactives & réassort automatique</p>
          </div>

          <div className="p-3 rounded-2xl border border-white/10 bg-black/20 hover:border-[#00E5FF]/40 transition-all space-y-1">
            <div className="flex items-center gap-1.5 text-[#00E5FF]">
              <BarChart3 size={14} />
              <span className="text-[11px] font-bold">Analyses & Ventes</span>
            </div>
            <p className="text-[10px] text-slate-400">Statistiques détaillées par collection</p>
          </div>

          <div className="p-3 rounded-2xl border border-white/10 bg-black/20 hover:border-emerald-400/40 transition-all space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <DollarSign size={14} />
              <span className="text-[11px] font-bold">Multi-Paiements</span>
            </div>
            <p className="text-[10px] text-slate-400">Crypto, Mobile Money, Visa & Mastercard</p>
          </div>

          <div className="p-3 rounded-2xl border border-white/10 bg-black/20 hover:border-purple-400/40 transition-all space-y-1">
            <div className="flex items-center gap-1.5 text-purple-400">
              <ShieldCheck size={14} />
              <span className="text-[11px] font-bold">Gouvernance IA</span>
            </div>
            <p className="text-[10px] text-slate-400">Validation & arbitrage sous 48h</p>
          </div>
        </div>

        {/* Actions Principales */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            onClick={() => {
              if (onOpenVendorDashboard) onOpenVendorDashboard();
              toast.success("Ouverture du Dashboard Vendeur Market Pro...");
            }}
            className="w-full sm:w-auto flex-1 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_20px_rgba(255,122,0,0.4)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Store size={16} />
            <span>Accéder au Dashboard Pro</span>
            <ArrowRight size={14} />
          </button>

          <button
            onClick={() => {
              if (onNavigateToSection) onNavigateToSection(1);
              toast.info("Redirection vers le Hub Vendeur (Demandes & Boutiques)...");
            }}
            className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
          >
            <Users size={16} className="text-[#FF7A00]" />
            <span>Gérer ma Boutique</span>
          </button>
        </div>

        {/* Passerelles vers les Cartes Connectées */}
        <div className="border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="font-mono text-[10px] text-[#FF7A00] uppercase font-bold">Passerelles Pro :</span>
          
          <div className="flex flex-wrap gap-2">
            {onNavigateToSection && (
              <>
                <button 
                  onClick={() => { onNavigateToSection(3); toast.info("Redirection vers l'Historique global"); }}
                  className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer bg-white/5 px-2.5 py-1 rounded-lg border border-white/5"
                >
                  <TrendingUp size={12} className="text-[#FF7A00]" /> Historique Ventes
                </button>

                <button 
                  onClick={() => { onNavigateToSection(5); toast.info("Redirection vers le Support Litiges"); }}
                  className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer bg-white/5 px-2.5 py-1 rounded-lg border border-white/5"
                >
                  <ShieldCheck size={12} className="text-emerald-400" /> Support & Litiges
                </button>

                <button 
                  onClick={() => { onNavigateToSection(2); toast.info("Redirection vers l'IA KATH (Stocks)"); }}
                  className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer bg-white/5 px-2.5 py-1 rounded-lg border border-white/5"
                >
                  <Sparkles size={12} className="text-[#00E5FF]" /> IA Stocks
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}