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

  // Fonction d'exportation PDF Haute Définition avec Tolérance aux Pannes
  const handleExportPDF = async () => {
    const certificate = certificateRef.current;
    if (!certificate) return;

    try {
      setExporting(true);
      toast.loading("Génération du certificat d'authenticité officiel...");

      let exportedWithLib = false;

      // Tentative 1 : Export via bibliothèques jsPDF / html2canvas si disponibles
      try {
        const html2canvasModule = await import('html2canvas');
        const jsPDFModule = await import('jspdf');
        
        const html2canvas = html2canvasModule.default || html2canvasModule;
        const jsPDF = jsPDFModule.jsPDF || jsPDFModule.default;

        if (html2canvas && jsPDF) {
          const canvas = await html2canvas(certificate, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#090d16'
          });

          const imgData = canvas.toDataURL('image/png');
          const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a5'
          });

          pdf.addImage(imgData, 'PNG', 0, 0, 210, 148);
          pdf.save(`certificat_collector_${serialNumber.toLowerCase()}.pdf`);
          exportedWithLib = true;
        }
      } catch (libErr) {
        console.warn("Module html2canvas/jsPDF non résolu par Turbopack, bascule sur l'export haute fidélité natif :", libErr);
      }

      // Tentative 2 : Fallback Natif Haute Résolution (Zero-Crash)
      if (!exportedWithLib) {
        const printWindow = window.open('', '_blank', 'width=900,height=650');
        if (printWindow) {
          printWindow.document.write(`
            <!DOCTYPE html>
            <html>
              <head>
                <title>Certificat d'Authenticité - ${serialNumber}</title>
                <style>
                  @page { size: A5 landscape; margin: 0; }
                  body {
                    margin: 0;
                    padding: 24px;
                    background: #090d16;
                    color: #ffffff;
                    font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    box-sizing: border-box;
                  }
                  .cert-box {
                    width: 100%;
                    max-width: 800px;
                    border: 2px solid #FF7A00;
                    border-radius: 20px;
                    padding: 30px;
                    background: radial-gradient(circle at top right, rgba(0, 229, 255, 0.1), transparent), #090d16;
                    box-shadow: 0 0 30px rgba(0,0,0,0.8);
                  }
                  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.15); padding-bottom: 15px; margin-bottom: 20px; }
                  .title { font-size: 22px; font-weight: 900; letter-spacing: 2px; color: #00E5FF; }
                  .serial { font-family: monospace; font-size: 16px; color: #FF7A00; font-weight: bold; }
                  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
                  .label { font-size: 11px; text-transform: uppercase; color: #94a3b8; margin-bottom: 4px; }
                  .value { font-size: 15px; font-weight: bold; color: #ffffff; }
                  .hash { font-family: monospace; font-size: 10px; color: #00E5FF; word-break: break-all; }
                  .footer { border-top: 1px solid rgba(255,255,255,0.15); padding-top: 15px; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
                </style>
              </head>
              <body>
                <div class="cert-box">
                  <div class="header">
                    <div>
                      <div class="title">NOVAKORAX × FONDATION FHT</div>
                      <div style="font-size: 12px; color: #94a3b8;">Certificat Officiel d'Authenticité & Titre de Propriété Numérique</div>
                    </div>
                    <div class="serial">${serialNumber}</div>
                  </div>
                  <div style="font-size: 20px; font-weight: bold; margin-bottom: 10px; color: #fff;">${productName}</div>
                  <div class="grid">
                    <div>
                      <div class="label">Propriétaire Certifié</div>
                      <div class="value">${buyerName}</div>
                    </div>
                    <div>
                      <div class="label">Date d'Émission</div>
                      <div class="value">${purchaseDate}</div>
                    </div>
                    <div>
                      <div class="label">Rétrocession Solidaire FHT</div>
                      <div class="value" style="color: #FF7A00;">${donationAmount.toLocaleString()} FCFA (100% Reversé)</div>
                    </div>
                    <div>
                      <div class="label">Statut Blockchain</div>
                      <div class="value" style="color: #10b981;">Sécurisé & Immuable ✓</div>
                    </div>
                  </div>
                  <div>
                    <div class="label">Empreinte Cryptographique (SHA-256)</div>
                    <div class="hash">${blockchainHash}</div>
                  </div>
                  <div class="footer">
                    <div>Garantie de Traçabilité Novakorax</div>
                    <div>Signé Cryptographiquement • Registre Décentralisé FHT</div>
                  </div>
                </div>
                <script>
                  window.onload = function() {
                    window.print();
                  }
                </script>
              </body>
            </html>
          `);
          printWindow.document.close();
        }
      }

      toast.dismiss();
      toast.success("Certificat d'Authenticité généré avec succès ! 📜");
    } catch (e: any) {
      toast.dismiss();
      console.error("Erreur génération certificat :", e);
      toast.error("Erreur lors de la génération du certificat.");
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
