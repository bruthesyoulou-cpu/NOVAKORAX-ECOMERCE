'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Package, CheckCircle, XCircle, Search } from 'lucide-react';

type VendorsManagementProps = {
  isDarkMode: boolean;
};

export default function VendorsManagement({ isDarkMode }: VendorsManagementProps) {
  const [vendors, setVendors] = useState([
    { id: 1, name: 'Boutique Dakar Style', status: 'Actif', items: 24, revenue: '1,250,000 FCFA' },
    { id: 2, name: 'Novakorax Official Wear', status: 'Actif', items: 56, revenue: '3,400,000 FCFA' },
    { id: 3, name: 'African Craft & Art', status: 'En attente', items: 12, revenue: '0 FCFA' },
  ]);

  const handleToggleStatus = (id: number) => {
    setVendors(vendors.map(v => {
      if (v.id === id) {
        const newStatus = v.status === 'Actif' ? 'Suspendu' : 'Actif';
        toast.success(`Statut du vendeur mis à jour : ${newStatus}`);
        return { ...v, status: newStatus };
      }
      return v;
    }));
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
    }`}>
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Package size={20} /> Gestion des Vendeurs
          </h3>
          <p className="text-xs text-slate-400 mt-1">Supervisez les marchands et validez leurs accès à la marketplace.</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/10 text-slate-400 uppercase font-mono text-[10px]">
              <th className="py-3 px-4">Boutique</th>
              <th className="py-3 px-4">Statut</th>
              <th className="py-3 px-4">Articles</th>
              <th className="py-3 px-4">Chiffre d'affaires</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {vendors.map((vendor) => (
              <tr key={vendor.id} className="hover:bg-white/5 transition-colors">
                <td className="py-4 px-4 font-bold">{vendor.name}</td>
                <td className="py-4 px-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    vendor.status === 'Actif' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {vendor.status}
                  </span>
                </td>
                <td className="py-4 px-4 font-mono">{vendor.items}</td>
                <td className="py-4 px-4 font-mono text-[#00E5FF]">{vendor.revenue}</td>
                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => handleToggleStatus(vendor.id)}
                    className="px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs transition-all cursor-pointer"
                  >
                    Changer Statut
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