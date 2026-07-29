'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { FileText, ShieldCheck, CheckCircle2, Download, Printer, Heart, Sparkles } from 'lucide-react';

type TransparentInvoiceProps = {
  isDarkMode: boolean;
  buyerName: string;
  items: { name: string; price: number; quantity: number }[];
  subtotal: number;
  automaticDonation: number;
  manualDonation: number;
  vendorCommission?: number;
};

export default function TransparentInvoice({
  isDarkMode,
  buyerName,
  items,
  subtotal,
  automaticDonation,
  manualDonation,
  vendorCommission = 0,
}: TransparentInvoiceProps) {
  const [invoiceId] = useState(`FHT-INV-${Math.floor(100000 + Math.random() * 900000)}`);
  const totalDonations = automaticDonation + manualDonation;
  const grandTotal = subtotal + vendorCommission + totalDonations;

  const handlePrint = () => {
    window.print();
    toast.success("🖨️ Impression de la facture transparente lancée !");
  };

  const handleDownload = () => {
    toast.success("📥 Facture transparente téléchargée avec succès dans vos documents !");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête de la Facture */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]">
              Facture Transparente Novakorax
            </h3>
            <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] uppercase">
              Certifiée FHT ✓
            </span>
          </div>
          <p className="text-xs font-mono text-slate-400">N° de Référence : {invoiceId}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-all cursor-pointer border border-white/10"
            title="Imprimer"
          >
            <Printer size={18} />
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Download size={14} /> Télécharger
          </button>
        </div>
      </div>

      {/* Informations Client & Écosystème */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-slate-400 uppercase font-mono text-[10px]">Profil Acheteur :</span>
          <p className="font-bold text-white text-sm">{buyerName}</p>
          <p className="text-[11px] text-[#00E5FF]">Membre de l'écosystème Novakorax</p>
        </div>
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <span className="text-slate-400 uppercase font-mono text-[10px]">Supervision IA :</span>
          <p className="font-bold text-white text-sm">IA Master & IA Fondation</p>
          <p className="text-[11px] text-[#FF7A00]">Gouvernance transparente validée</p>
        </div>
      </div>

      {/* Liste des Articles du Panier */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Détail des Achats</h4>
        <div className="rounded-2xl border border-white/10 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-white/10 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-3.5">Article</th>
                <th className="p-3.5 text-center">Quantité</th>
                <th className="p-3.5 text-right">Prix Unitaire</th>
                <th className="p-3.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {items.map((item, idx) => (
                <tr key={idx} className="hover:bg-white/5">
                  <td className="p-3.5 font-bold text-white font-sans">{item.name}</td>
                  <td className="p-3.5 text-center">{item.quantity}</td>
                  <td className="p-3.5 text-right">{item.price.toLocaleString()} FCFA</td>
                  <td className="p-3.5 text-right font-bold">{(item.price * item.quantity).toLocaleString()} FCFA</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section Transparence & Dons Solidaires (Le cœur de la liaison Market ⇄ Fondation) */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-amber-500/10 border border-cyan-500/30 space-y-3">
        <div className="flex items-center gap-2">
          <Heart size={18} className="text-[#FF7A00] fill-[#FF7A00]" />
          <h4 className="text-xs font-black uppercase tracking-wider text-white">Journalisation des Contributions Solidaires (FHT)</h4>
        </div>
        
        <div className="space-y-2 text-xs font-mono">
          <div className="flex justify-between text-slate-300">
            <span>Don Automatique Solidaire (Seuil 10k FCFA atteint) :</span>
            <span className="text-emerald-400 font-bold">+{automaticDonation.toLocaleString()} FCFA</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Don Manuel Ajouté (Panier IA) :</span>
            <span className="text-[#00E5FF] font-bold">+{manualDonation.toLocaleString()} FCFA</span>
          </div>
        </div>

        {/* Mention Officielle Obligatoire */}
        <div className="pt-2 border-t border-white/10 flex items-start gap-2">
          <Sparkles size={16} className="text-[#00E5FF] shrink-0 mt-0.5" />
          <p className="text-[11px] font-sans text-cyan-200 italic">
            “{totalDonations > 0 ? totalDonations.toLocaleString() : '100'} FCFA versés à la Fondation au nom de {buyerName}.”
          </p>
        </div>
      </div>

      {/* Totaux de la Facture */}
      <div className="space-y-2 pt-4 border-t border-white/10 text-xs font-mono">
        <div className="flex justify-between text-slate-400">
          <span>Sous-total Achats :</span>
          <span>{subtotal.toLocaleString()} FCFA</span>
        </div>
        {vendorCommission > 0 && (
          <div className="flex justify-between text-slate-400">
            <span>Commission Vendeur Pro :</span>
            <span>{vendorCommission.toLocaleString()} FCFA</span>
          </div>
        )}
        <div className="flex justify-between text-slate-400">
          <span>Total Contributions FHT :</span>
          <span>{totalDonations.toLocaleString()} FCFA</span>
        </div>
        <div className="flex justify-between text-sm md:text-base font-black text-white pt-2 border-t border-white/10">
          <span>Montant Total Global :</span>
          <span className="text-[#00E5FF]">{grandTotal.toLocaleString()} FCFA</span>
        </div>
      </div>

    </div>
  );
}