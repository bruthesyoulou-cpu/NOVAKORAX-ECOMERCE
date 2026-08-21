'use client';

import React, { useRef, useState } from 'react';
import { Download, Share2, Mail, Phone, Globe, ShieldCheck, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

type ShopBusinessCardProps = {
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  website: string;
  subscriptionPlan: 'free' | 'pro' | 'vip' | 'basic' | 'business' | 'premium' | string;
  shopUrl: string;
  isDarkMode: boolean;
};

export default function ShopBusinessCard({
  shopName,
  ownerName,
  email,
  phone,
  website,
  subscriptionPlan,
  shopUrl,
  isDarkMode
}: ShopBusinessCardProps) {
  const cardRectoRef = useRef<HTMLDivElement | null>(null);
  const cardVersoRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState(false);

  // Fonction d'export PNG (html2canvas)
  const handleExportPNG = async (side: 'recto' | 'verso') => {
    const targetRef = side === 'recto' ? cardRectoRef.current : cardVersoRef.current;
    if (!targetRef) return;

    try {
      setExporting(true);
      toast.loading(`Génération de l'image ${side.toUpperCase()}...`);

      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(targetRef, {
        scale: 4, // Haute Définition pour impression
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#030712'
      });

      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `carte_visite_${shopName.replace(/\s+/g, '_').toLowerCase()}_${side}.png`;
      link.click();

      toast.dismiss();
      toast.success(`Image ${side.toUpperCase()} téléchargée avec succès ! 📸`);
    } catch (e) {
      toast.dismiss();
      console.error(e);
      toast.error("Erreur lors de la capture de l'image.");
    } finally {
      setExporting(false);
    }
  };

  // Fonction d'export PDF haute définition prêt à l'impression (jsPDF + html2canvas)
  const handleExportPDF = async () => {
    const recto = cardRectoRef.current;
    const verso = cardVersoRef.current;
    if (!recto || !verso) return;

    try {
      setExporting(true);
      toast.loading("Génération du document PDF Vectoriel...");

      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      // Capture Recto
      const canvasRecto = await html2canvas(recto, { scale: 4, useCORS: true });
      const imgRecto = canvasRecto.toDataURL('image/png');

      // Capture Verso
      const canvasVerso = await html2canvas(verso, { scale: 4, useCORS: true });
      const imgVerso = canvasVerso.toDataURL('image/png');

      // Initialisation PDF au format standard 85mm x 55mm
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [85, 55]
      });

      // Page 1: Recto
      pdf.addImage(imgRecto, 'PNG', 0, 0, 85, 55);
      
      // Page 2: Verso
      pdf.addPage([85, 55], 'landscape');
      pdf.addImage(imgVerso, 'PNG', 0, 0, 85, 55);

      pdf.save(`carte_visite_${shopName.replace(/\s+/g, '_').toLowerCase()}.pdf`);

      toast.dismiss();
      toast.success("Document PDF double-face généré avec succès ! 📄");
    } catch (e) {
      toast.dismiss();
      console.error(e);
      toast.error("Erreur lors de l'export PDF.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8 p-6 rounded-3xl bg-black/40 border border-white/10 backdrop-blur-xl max-w-4xl mx-auto">
      
      <div className="text-center space-y-1">
        <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center justify-center gap-2">
          <Sparkles size={16} /> Moteur d'Impression Marchand
        </h3>
        <p className="text-[11px] text-slate-400 font-mono">Générez votre carte de visite double-face (85 x 55 mm) prête pour l'impression.</p>
      </div>

      {/* Grille d'affichage Recto / Verso */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
        
        {/* RECTO */}
        <div className="space-y-3 w-full max-w-[340px]">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block text-center">Recto (Face avant)</span>
          <div
            ref={cardRectoRef}
            className="w-full aspect-[85/55] rounded-2xl bg-gradient-to-br from-[#0B1528] via-[#030712] to-[#0D244E] border border-white/10 p-5 flex flex-col justify-between relative overflow-hidden shadow-2xl"
          >
            {/* Background cyan glow effect */}
            <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#00E5FF]/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-base font-black tracking-wide text-white uppercase truncate max-w-[170px]">{shopName}</h4>
                <span className="text-[8px] font-mono text-[#00E5FF] tracking-wider uppercase block">{ownerName}</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#FF7A00]/20 text-[#FF7A00] text-[7px] font-mono font-bold uppercase tracking-wider border border-[#FF7A00]/30">
                {subscriptionPlan} Partner
              </span>
            </div>

            <div className="flex justify-between items-end pt-4">
              {/* QR Code de l'API publique (haute définition, aucun module requis) */}
              <div className="w-[46px] h-[46px] rounded-lg bg-white shrink-0 border border-white/20 shadow-md flex items-center justify-center overflow-hidden">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(shopUrl)}`}
                  alt="QR Code Boutique"
                  className="w-10 h-10 object-contain"
                />
              </div>
              
              <div className="text-right space-y-1">
                <p className="text-[7px] font-mono text-slate-400">Catalogue Virtuel Novakorax</p>
                <p className="text-[8px] font-mono text-[#00E5FF] font-bold">Scannez pour commander</p>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => handleExportPNG('recto')}
            disabled={exporting}
            className="w-full py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-[10px] font-bold uppercase tracking-widest text-slate-300 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Download size={12} /> PNG Recto
          </button>
        </div>

        {/* VERSO */}
        <div className="space-y-3 w-full max-w-[340px]">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block text-center">Verso (Face arrière)</span>
          <div
            ref={cardVersoRef}
            className="w-full aspect-[85/55] rounded-2xl bg-gradient-to-bl from-[#0D244E] via-[#030712] to-[#0B1528] border border-white/10 p-5 flex flex-col justify-between relative overflow-hidden shadow-2xl"
          >
            {/* Orange glow effect */}
            <div className="absolute -bottom-12 -left-12 w-28 h-28 bg-[#FF7A00]/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
              <ShieldCheck size={12} className="text-[#00E5FF]" />
              <span className="text-[8px] font-mono text-slate-300 uppercase tracking-widest">Partenaire Agréé Novakorax</span>
            </div>

            <div className="space-y-2 py-2 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-slate-300">
                <Phone size={10} className="text-[#00E5FF]" />
                <span className="text-[9px] font-mono truncate">{phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Mail size={10} className="text-[#00E5FF]" />
                <span className="text-[9px] font-mono truncate">{email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Globe size={10} className="text-[#00E5FF]" />
                <span className="text-[9px] font-mono truncate">{website}</span>
              </div>
            </div>

            <div className="text-[7px] font-mono text-slate-400 text-center border-t border-white/5 pt-1.5">
              NOVAKORAX STREETWEAR PLATFORM 2026
            </div>
          </div>

          <button
            onClick={() => handleExportPNG('verso')}
            disabled={exporting}
            className="w-full py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-[10px] font-bold uppercase tracking-widest text-slate-300 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Download size={12} /> PNG Verso
          </button>
        </div>

      </div>

      {/* Bouton d'exportation double-face PDF haute fidélité */}
      <div className="flex justify-center pt-4 border-t border-white/5">
        <button
          onClick={handleExportPDF}
          disabled={exporting}
          className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Download size={16} /> Exporter le PDF Double-Face Haute Définition
        </button>
      </div>

    </div>
  );
}
