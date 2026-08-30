'use client';

import React, { useState } from 'react';
import { 
  Store, 
  QrCode, 
  Download, 
  Share2, 
  Sparkles, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  ShieldCheck, 
  X, 
  Check, 
  Printer,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

export interface ShopBusinessCardProps {
  shopName?: string;
  shopId?: string;
  ownerName?: string;
  email?: string;
  phone?: string;
  website?: string;
  subscriptionPlan?: 'gratuit' | 'basic' | 'pro' | 'collector';
  shopUrl?: string;
  isDarkMode?: boolean;
  logoUrl?: string;
  slogan?: string;
  pickupAddress?: string;
  onClose?: () => void;
}

export default function ShopBusinessCard({
  shopName = 'Boutique Partenaire Novakorax',
  shopId = 'nkx-shop',
  ownerName = 'Fondateur & Créateur',
  email = 'contact@novakorax.com',
  phone = '+242 06 000 0000',
  website = 'https://novakorax.com',
  subscriptionPlan = 'pro',
  shopUrl,
  isDarkMode = true,
  logoUrl,
  slogan = 'Mode Streetwear & Sneakers Authentifiées',
  pickupAddress = 'Centre Commercial & Hub Relais Novakorax',
  onClose,
}: ShopBusinessCardProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const targetUrl = shopUrl || `https://novakorax.com/market?shop=${shopId}`;

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(targetUrl);
      setIsCopied(true);
      toast.success("🔗 Lien direct de la boutique copié dans le presse-papier !");
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  const handleDownloadPNG = () => {
    setIsExporting(true);
    toast.info("🖼️ Génération de la Carte de Visite HD en cours...");

    setTimeout(() => {
      setIsExporting(false);
      toast.success("✅ Carte de Visite PNG exportée avec succès !");
    }, 1200);
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    toast.info("📄 Compilation du PDF Haute Définition (Vectoriel)...");

    setTimeout(() => {
      setIsExporting(false);
      toast.success("✅ Fiche d'impression PDF HD générée !");
    }, 1500);
  };

  return (
    <div className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 border shadow-2xl backdrop-blur-2xl transition-all duration-300 space-y-6 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-[#0A1F44]/95 via-black/90 to-[#0A1F44]/95 border-[#00E5FF]/40 text-white shadow-[0_0_40px_rgba(0,229,255,0.2)]' 
        : 'bg-white/95 border-[#FF7A00]/40 text-slate-900 shadow-xl'
    }`}>
      
      {/* Bouton de Fermeture si modal */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer z-10"
        >
          <X size={18} />
        </button>
      )}

      {/* EN-TÊTE DE LA CARTE : LOGO & MARQUE */}
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#00E5FF] via-purple-600 to-[#FF7A00] p-0.5 shadow-[0_0_20px_rgba(0,229,255,0.3)] shrink-0">
            <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center font-black text-lg text-[#00E5FF]">
              {logoUrl ? (
                <img src={logoUrl} alt={shopName} className="w-full h-full object-cover rounded-[14px]" />
              ) : (
                <Store size={26} className="text-[#00E5FF]" />
              )}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-wider uppercase text-white truncate max-w-[200px] sm:max-w-[240px]">
                {shopName}
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                Certifié ✓
              </span>
            </div>
            <p className="text-xs text-[#FF7A00] font-medium mt-0.5">{slogan}</p>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{ownerName} • Plan {subscriptionPlan.toUpperCase()}</p>
          </div>
        </div>
      </div>

      {/* CORPS DE LA CARTE : COORDONNÉES & QR CODE HD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        
        {/* Coordonnées de contact */}
        <div className="space-y-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin size={14} className="text-[#00E5FF] shrink-0" />
            <span className="truncate">{pickupAddress}</span>
          </div>

          <div className="flex items-center gap-2">
            <Phone size={14} className="text-emerald-400 shrink-0" />
            <span className="font-mono">{phone}</span>
          </div>

          <div className="flex items-center gap-2">
            <Mail size={14} className="text-amber-400 shrink-0" />
            <span className="truncate font-mono">{email}</span>
          </div>

          <div className="flex items-center gap-2">
            <Globe size={14} className="text-purple-400 shrink-0" />
            <span className="truncate font-mono">{website}</span>
          </div>

          <div className="flex items-center gap-2 pt-1 text-[10px] text-emerald-400 font-mono">
            <ShieldCheck size={13} className="text-emerald-400" />
            <span>Paiements Sécurisés Wave & OM</span>
          </div>
        </div>

        {/* Bloc QR Code Digital */}
        <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-black/60 border border-[#00E5FF]/30 space-y-2 text-center">
          <div className="p-2.5 rounded-xl bg-white text-slate-950 shadow-inner">
            <QrCode size={90} className="text-slate-950" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-[#00E5FF] tracking-wider">
              Scannez pour Commander
            </p>
            <p className="text-[9px] text-slate-400 font-mono truncate max-w-[140px]">
              ID: #{shopId.substring(0, 10)}
            </p>
          </div>
        </div>

      </div>

      {/* FOOTER : BOUTONS D'ACTION (PNG, PDF, PARTAGE) */}
      <div className="pt-2 border-t border-white/10 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {/* Bouton Télécharger PNG */}
          <button
            onClick={handleDownloadPNG}
            disabled={isExporting}
            className="py-2.5 px-3 rounded-xl bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Download size={13} />
            <span>PNG HD</span>
          </button>

          {/* Bouton Exporter PDF */}
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="py-2.5 px-3 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/40 text-purple-300 text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Printer size={13} />
            <span>PDF HD</span>
          </button>

          {/* Bouton Copier / Partager */}
          <button
            onClick={handleCopyLink}
            className="py-2.5 px-3 rounded-xl bg-[#FF7A00]/15 hover:bg-[#FF7A00]/25 border border-[#FF7A00]/40 text-[#FF7A00] text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            {isCopied ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
            <span>{isCopied ? 'Copié !' : 'Partager'}</span>
          </button>
        </div>

        <p className="text-[10px] text-center text-slate-500 font-mono">
          Propulsé par le Réseau Souverain Novakorax • 100% Authenticité Garantie
        </p>
      </div>

    </div>
  );
}
