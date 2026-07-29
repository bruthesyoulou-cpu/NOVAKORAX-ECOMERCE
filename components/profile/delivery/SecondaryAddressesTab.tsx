'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { MapPin, Plus, Trash2, Check, Building, Home } from 'lucide-react';

type SecondaryAddressesTabProps = {
  isDarkMode: boolean;
};

export default function SecondaryAddressesTab({ isDarkMode }: SecondaryAddressesTabProps) {
  const [addresses, setAddresses] = useState([
    { id: 1, title: 'Bureau (Plateau)', street: 'Rue Carnot x Rue Vincens', city: 'Dakar', type: 'travail', default: false },
    { id: 2, title: 'Maison Familiale', street: 'Corniche Ouest', city: 'Dakar', type: 'maison', default: false },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newStreet.trim()) return;

    const newItem = {
      id: addresses.length + 1,
      title: newTitle,
      street: newStreet,
      city: newCity || 'Dakar',
      type: 'autre',
      default: false
    };

    setAddresses([...addresses, newItem]);
    setNewTitle('');
    setNewStreet('');
    setNewCity('');
    setShowAddModal(false);
    toast.success("Adresse secondaire ajoutée avec succès !");
  };

  const handleDelete = (id: number) => {
    setAddresses(addresses.filter(a => a.id !== id));
    toast.info("Adresse secondaire supprimée.");
  };

  const handleSetDefault = (id: number) => {
    toast.success("Adresse définie comme choix rapide pour la prochaine commande !");
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <MapPin size={20} /> Adresses Secondaires
            </h3>
            <p className="text-xs text-slate-400 mt-1">Gérez vos lieux de livraison fréquents (bureau, famille, points de retrait).</p>
          </div>
          <button
            onClick={() => setShowAddModal(!showAddModal)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5"
          >
            <Plus size={14} /> {showAddModal ? 'Fermer' : 'Ajouter une adresse'}
          </button>
        </div>

        {showAddModal && (
          <form onSubmit={handleAddAddress} className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF]">Nouvelle adresse secondaire</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Intitulé (ex: Bureau, Entrepôt...)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
                required
              />
              <input
                type="text"
                placeholder="Rue / Quartier"
                value={newStreet}
                onChange={(e) => setNewStreet(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
                required
              />
              <input
                type="text"
                placeholder="Ville"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((adr) => (
            <div key={adr.id} className="p-5 rounded-2xl border border-white/10 bg-black/30 flex flex-col justify-between space-y-4 hover:border-[#00E5FF]/40 transition-all">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold flex items-center gap-2 text-[#00E5FF]">
                    {adr.type === 'travail' ? <Building size={16} /> : <Home size={16} />} {adr.title}
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">{adr.city}</span>
                </div>
                <p className="text-xs text-slate-300 font-mono pt-1">{adr.street}</p>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-white/10">
                <button
                  onClick={() => handleSetDefault(adr.id)}
                  className="text-xs text-[#00E5FF] hover:underline font-bold cursor-pointer flex items-center gap-1"
                >
                  <Check size={14} /> Utiliser pour la commande
                </button>
                <button
                  onClick={() => handleDelete(adr.id)}
                  className="text-xs text-red-400 hover:text-red-300 cursor-pointer p-1"
                  title="Supprimer"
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