'use client';

import React, { useRef, useState } from 'react';
import { Download, ShieldCheck, Heart, Sparkles, Award } from 'lucide-react';
import { toast } from 'sonner';

type CollectorCertificateProps = {
  serialNumber: string;
  productName: string;
  buyerName: string;
  purchaseDate: string;
  blockchainHash: string;
  donationAmount: number; // impact solidaire FHT
  isDarkMode: boolean;
};

export default function CollectorCertificate({
  serialNumber,
  productName,
  buyerName,
  purchaseDate,
  blockchainHash,
  donationAmount,
  isDarkMode
}: CollectorCertificateProps) {
  const certificateRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState(false);

  // Fonction d'exportation PDF Haute Définition
  const handleExportPDF = async () => {
    const certificate = certificateRef.current;
    if (!certificate) return;

    try {
      setExporting(true);
      toast.loading("Génération du certificat d'authenticité officiel...");

      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(certificate, {
        scale: 3, // HD
        useCORS: true,
        backgroundColor: '#030712'
      });

      const imgData = canvas.toDataURL('image/png');

      // Création du document PDF (A5 paysage : 210mm x 148mm)
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a5'
      });

      pdf.addImage(imgData, 'PNG', 0, 0, 210, 148);
      pdf.save(`certificat_collector_${serialNumber.toLowerCase()}.pdf`);

      toast.dismiss();
      toast.success("Certificat d'Authenticité PDF téléchargé avec succès ! 📜");
    } catch (e) {
      toast.dismiss();
      console.error(e);
      toast.error("Erreur lors de la génération du certificat PDF.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto p-4 sm:p-6 rounded-3xl bg-black/40 border border-white/10 backdrop-blur-xl">
      
      {/* Certificat visuel scellé */}
      <div
        ref={certificateRef}
        className="w-full aspect-[210/148] rounded-2xl bg-gradient-to-br from-[#0B1528] via-[#030712] to-[#0A1F44] border-2 border-amber-500/40 p-8 flex flex-col justify-between relative overflow-hidden shadow-2xl"
      >
        {/* Fine border decoration */}
        <div className="absolute inset-2 border border-amber-500/20 rounded-xl pointer-events-none" />

        {/* Glow Effects */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#FF7A00]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[#00E5FF]/10 rounded-full blur-3xl pointer-events-none" />

        {/* En-tête */}
        <div className="flex justify-between items-start border-b border-amber-500/20 pb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Award size={24} />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase text-white tracking-[0.2em]">Certificat d'Authenticité</h3>
              <p className="text-[9px] font-mono text-amber-500 font-bold uppercase tracking-wider">Heaven Terrence Foundation (FHT)</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[8px] font-mono text-slate-400 block">SÉRIE LIMITÉE</span>
            <span className="text-xs font-mono font-black text-amber-400 tracking-wider">{serialNumber}</span>
          </div>
        </div>

        {/* Corps du Certificat */}
        <div className="py-4 space-y-3 relative z-10 flex-1 flex flex-col justify-center">
          <p className="text-center text-[10px] text-slate-400 italic">
            Ce document scelle l'achat solidaire et l'authenticité de la pièce de collection
          </p>
          <h4 className="text-center text-lg sm:text-xl font-black text-white uppercase tracking-wider">
            {productName}
          </h4>
          <p className="text-center text-xs text-slate-300">
            Attribué à <b className="text-white">{buyerName}</b> le <span className="font-mono text-slate-400">{purchaseDate}</span>
          </p>
          
          <div className="flex justify-center items-center gap-2 text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-1.5 w-fit mx-auto">
            <Heart size={12} className="fill-current" />
            <span>Impact Solidaire reversé à la Fondation : {donationAmount.toLocaleString()} FCFA</span>
          </div>
        </div>

        {/* Bas de page / Cryptographie */}
        <div className="flex justify-between items-end border-t border-white/5 pt-4 relative z-10">
          <div className="space-y-1 max-w-[70%]">
            <span className="text-[7px] font-mono text-slate-500 uppercase block">Hash Cryptographique Blockchain</span>
            <p className="text-[8px] font-mono text-[#00E5FF] truncate select-all">{blockchainHash}</p>
          </div>

          <div className="flex items-center gap-4">
            {/* Signature FHT */}
            <div className="text-right space-y-0.5">
              <span className="text-[7px] font-mono text-slate-500 uppercase block font-bold">Signature Officielle</span>
              <span className="text-[10px] font-serif italic text-amber-400 font-bold block pr-2">Heaven Terrence</span>
            </div>
            
            {/* QR Code de l'API publique (haute définition, aucun module requis) */}
            <div className="w-8 h-8 rounded bg-white border border-white/10 shadow-md shrink-0 flex items-center justify-center overflow-hidden">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(`https://novakorax.com/verify/collector/${serialNumber}`)}`}
                alt="QR Code Certificat"
                className="w-7 h-7 object-contain"
              />
            </div>
          </div>
        </div>

      </div>

      {/* Bouton d'exportation PDF */}
      <button
        onClick={handleExportPDF}
        disabled={exporting}
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
      >
        <Download size={16} /> Exporter le Certificat en PDF Haute Définition
      </button>

    </div>
  );
}
