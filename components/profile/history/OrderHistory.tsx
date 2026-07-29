'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Truck, PackageCheck, Clock, Eye } from 'lucide-react';

type OrderHistoryProps = {
  isDarkMode: boolean;
};

export default function OrderHistory({ isDarkMode }: OrderHistoryProps) {
  const [orders, setOrders] = useState([
    { id: 'ORD-8921', items: '2x Hoodie Novakorax (Noir, L)', total: '50,000 XOF', status: 'Livré', date: '22 Juil 2026', tracking: 'EXPR-992-DK' },
    { id: 'ORD-8410', items: '1x Casquette Streetwear Snapback', total: '12,500 XOF', status: 'En cours de livraison', date: '20 Juil 2026', tracking: 'EXPR-841-DK' },
    { id: 'ORD-7632', items: '3x T-shirt Oversize Logo Edition', total: '45,000 XOF', status: 'Expédié', date: '15 Juil 2026', tracking: 'EXPR-763-DK' },
  ]);

  const handleTrackOrder = (tracking: string) => {
    toast.info(`Suivi du colis [${tracking}] : En transit vers votre hub principal.`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Truck size={20} /> Historique des Commandes & Livraisons
          </h3>
          <p className="text-xs text-slate-400 mt-1">Suivez l'état de vos commandes et l'historique de vos livraisons express.</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/10 text-slate-400 uppercase font-mono text-[10px]">
              <th className="py-3 px-4">N° Commande</th>
              <th className="py-3 px-4">Articles</th>
              <th className="py-3 px-4">Montant Total</th>
              <th className="py-3 px-4">Statut Livraison</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-right">Suivi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {orders.map((ord) => (
              <tr key={ord.id} className="hover:bg-white/5 transition-colors">
                <td className="py-4 px-4 font-mono font-bold text-[#00E5FF]">{ord.id}</td>
                <td className="py-4 px-4 font-medium">{ord.items}</td>
                <td className="py-4 px-4 font-mono">{ord.total}</td>
                <td className="py-4 px-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-max ${
                    ord.status === 'Livré' 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {ord.status === 'Livré' ? <PackageCheck size={12} /> : <Clock size={12} />} {ord.status}
                  </span>
                </td>
                <td className="py-4 px-4 font-mono text-slate-400">{ord.date}</td>
                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => handleTrackOrder(ord.tracking)}
                    className="px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Eye size={12} /> Suivre
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}