'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { History, RotateCcw, Trash2, MapPin } from 'lucide-react';

type AddressHistoryTabProps = {
  isDarkMode: boolean;
};

export default function AddressHistoryTab({ isDarkMode }: AddressHistoryTabProps) {
  const [history, setHistory] = useState([
    { id: 1, address: 'Avenue Bourguiba, Point E, Dakar', usedCount: 12, lastUsed: 'Il y a 3 jours' },
    { id: 2, address: 'Rue Carnot x Rue Vincens, Plateau, Dakar', usedCount: 5, lastUsed: 'Il y a 2 semaines' },
    { id: 3, address: 'Corniche Ouest, Dakar', usedCount: 2, lastUsed: 'Il y a 1 mois' },
  ]);

  const handleReuse = (address: string) => {
    toast.success(`Adresse "${address}" appliquée pour votre prochaine commande !`);
  };

  const handleDelete = (id: number) => {
    setHistory(history.filter(h => h.id !== id));
    toast.info("Adresse retirée de l'historique.");
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <History size={20} /> Historique des Adresses Utilisées
          </h3>
          <p className="text-xs text-slate-400 mt-1">Retrouvez les adresses employées lors de vos précédentes commandes et réutilisez-les en un clic.</p>
        </div>

        <div className="space-y-3">
          {history.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:border-[#00E5FF]/40 transition-all">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] mt-0.5">
                  <MapPin size={16} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold">{item.address}</h4>
                  <p className="text-[10px] font-mono text-slate-400">Utilisée {item.usedCount} fois • Dernière utilisation : {item.lastUsed}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                <button
                  onClick={() => handleReuse(item.address)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#00E5FF] transition-all cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw size={12} /> Réutiliser
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all cursor-pointer"
                  title="Supprimer de l'historique"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>

    </div>
  );
}