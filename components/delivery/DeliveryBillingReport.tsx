'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Receipt, CreditCard, Smartphone, Coins, Download, CheckCircle2 } from 'lucide-react';
import { jsPDF } from 'jspdf';

type DeliveryBillingReportProps = {
  isDarkMode: boolean;
};

interface BillingItem {
  id: string;
  order: string;
  courier: string;
  amount: string;
  method: string;
  status: string;
}

export default function DeliveryBillingReport({ isDarkMode }: DeliveryBillingReportProps) {
  const [billingData, setBillingData] = useState<BillingItem[]>([
    { id: 'BIL-9428', order: 'CMD-9428', courier: 'Chanique Mouamba', amount: '1 500 FCFA', method: 'Wave / Mobile Money', status: 'Payé' },
    { id: 'BIL-01', order: 'CMD-8492', courier: 'Shala Myguo', amount: '2 500 FCFA', method: 'Mobile Money', status: 'Payé' }
  ]);

  useEffect(() => {
    async function fetchBilling() {
      try {
        const { data, error } = await supabase
          .from('courier_transactions')
          .select(`
            id,
            amount,
            transaction_type,
            status,
            couriers (
              name
            ),
            deliveries (
              order_number
            )
          `)
          .order('created_at', { ascending: false });

        if (!error && data) {
          const formatted: BillingItem[] = data.map((t: any) => ({
            id: t.id.slice(0, 8).toUpperCase(),
            order: t.deliveries?.order_number || 'CMD-NKX',
            courier: t.couriers?.name || 'Livreur Externe',
            amount: `${Number(t.amount).toLocaleString()} FCFA`,
            method: t.transaction_type === 'withdrawal' ? 'Virement bancaire' : 'Mobile Money',
            status: t.status === 'completed' ? 'Payé' : 'En attente'
          }));
          setBillingData(formatted);
        }
      } catch (err) {
        console.error("Error fetching billing logs:", err);
      }
    }

    fetchBilling();

    const channel = supabase
      .channel('admin-billing-channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'courier_transactions' },
        () => {
          fetchBilling();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Facturation & Reglements Logistiques", 14, 20);
    
    let yPos = 35;
    doc.setFontSize(10);
    billingData.forEach((item, index) => {
      doc.text(`ID: ${item.id} | Commande: ${item.order} | Livreur: ${item.courier} | Montant: ${item.amount} | Statut: ${item.status}`, 14, yPos);
      yPos += 10;
    });

    doc.save("Rapport_Facturation_Novakorax.pdf");
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-cyan-500/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Receipt size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Facturation & Règlements Logistiques</h4>
            <p className="text-[11px] text-slate-400">Suivi des frais de course et commissions versées aux livreurs</p>
          </div>
        </div>

        <button 
          onClick={handleExportPDF}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black uppercase flex items-center gap-2 transition-all cursor-pointer"
        >
          <Download size={14} /> Exporter PDF
        </button>
      </div>

      {/* Tableau des règlements */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-[10px] font-mono text-slate-400 uppercase">
              <th className="py-3 px-4">ID Facture</th>
              <th className="py-3 px-4">Commande</th>
              <th className="py-3 px-4">Livreur</th>
              <th className="py-3 px-4">Montant Course</th>
              <th className="py-3 px-4">Paiement</th>
              <th className="py-3 px-4">Statut</th>
            </tr>
          </thead>
          <tbody className="text-xs divide-y divide-white/5">
            {billingData.map((item) => (
              <tr key={item.id} className="hover:bg-white/5 transition-all">
                <td className="py-3 px-4 font-mono font-bold text-[#00E5FF]">{item.id}</td>
                <td className="py-3 px-4 font-mono">{item.order}</td>
                <td className="py-3 px-4 text-white font-bold">{item.courier}</td>
                <td className="py-3 px-4 font-mono text-amber-400">{item.amount}</td>
                <td className="py-3 px-4 flex items-center gap-1.5 text-slate-300 pt-3.5">
                  <Smartphone size={13} className="text-cyan-400" /> {item.method}
                </td>
                <td className="py-3 px-4">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase inline-flex items-center gap-1">
                    <CheckCircle2 size={12} /> {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}