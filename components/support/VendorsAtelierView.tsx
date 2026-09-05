'use client';

import { Store, AlertTriangle, Clock } from 'lucide-react';

export default function VendorsAtelierView() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#030B1C] p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider text-purple-500 flex items-center gap-2">
            <Store size={24} /> Ateliers Vendeurs & Préparations
          </h2>
          <p className="text-xs text-slate-400 mt-1">Supervision des commandes en cours de préparation chez les partenaires.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mock Alert 1 */}
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 flex items-start gap-4">
          <div className="p-3 bg-rose-500/20 text-rose-400 rounded-lg">
            <AlertTriangle size={20} />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Dakar Streetwear Studio</h4>
            <p className="text-xs text-rose-300 mt-1">Retard critique : 3 commandes en attente depuis &gt; 4h.</p>
            <div className="mt-3 flex gap-2">
              <button className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30 hover:bg-rose-500/30 transition-all">
                Contacter le vendeur
              </button>
            </div>
          </div>
        </div>

        {/* Mock Alert 2 */}
        <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-start gap-4">
          <div className="p-3 bg-amber-500/20 text-amber-400 rounded-lg">
            <Clock size={20} />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Sneakers Hub SN</h4>
            <p className="text-xs text-amber-300 mt-1">Volume élevé : 12 commandes en préparation. Risque de goulot d'étranglement.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
