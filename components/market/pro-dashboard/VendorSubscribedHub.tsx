'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, TrendingUp, Package, ShieldCheck, Plus, Trash2, Edit, DollarSign, Bot, Lock, CheckCircle2, ShoppingBag } from 'lucide-react';

type VendorProduct = {
  id: string;
  name: string;
  price: number;
  stock: number;
  sales: number;
  category: string;
  status: 'Actif' | 'En attente de validation IA';
};

type VendorSubscribedHubProps = {
  isDarkMode: boolean;
};

export default function VendorSubscribedHub({ isDarkMode }: VendorSubscribedHubProps) {
  // Simulation de l'état d'abonnement actif du vendeur
  const [isSubscribed, setIsSubscribed] = useState<boolean>(true);

  // Catalogue géré par le vendeur Pro
  const [products, setProducts] = useState<VendorProduct[]>([
    {
      id: 'vp-1',
      name: 'Veste Bomber Urban Pro',
      price: 65000,
      stock: 14,
      sales: 38,
      category: 'Streetwear',
      status: 'Actif'
    },
    {
      id: 'vp-2',
      name: 'Casquette Snapback Solar Pro',
      price: 18500,
      stock: 28,
      sales: 52,
      category: 'Accessoires',
      status: 'Actif'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'catalog' | 'stats' | 'orders'>('catalog');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  
  // Nouveaux champs produit
  const [newName, setNewName] = useState<string>('');
  const [newPrice, setNewPrice] = useState<string>('');
  const [newStock, setNewStock] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Streetwear');

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice || !newStock) {
      toast.error("Veuillez remplir tous les champs du produit.");
      return;
    }

    const newProd: VendorProduct = {
      id: `vp-${Date.now()}`,
      name: newName,
      price: Number(newPrice),
      stock: Number(newStock),
      sales: 0,
      category: newCategory,
      status: 'Actif'
    };

    setProducts([newProd, ...products]);
    setNewName('');
    setNewPrice('');
    setNewStock('');
    setShowAddModal(false);
    toast.success("✨ Produit ajouté et validé par l'IA Market !");
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    toast.info("Produit supprimé du catalogue pro.");
  };

  if (!isSubscribed) {
    return (
      <div className="p-12 text-center space-y-6 max-w-xl mx-auto rounded-3xl bg-black/40 border border-white/10">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#FF7A00]/20 text-[#FF7A00] flex items-center justify-center border border-[#FF7A00]/30">
          <Lock size={32} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-black uppercase text-white">Abonnement Vendeur Pro Requis</h3>
          <p className="text-xs text-slate-400">
            Ce tableau de bord exclusif est accessible uniquement après souscription à l'abonnement partenaire Novakorax.
          </p>
        </div>
        <button
          onClick={() => {
            setIsSubscribed(true);
            toast.success("🎉 Abonnement activé avec succès ! Bienvenue sur votre Dashboard Pro.");
          }}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer"
        >
          Activer mon Abonnement Partenaire
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn w-full max-w-5xl mx-auto py-4">
      
      {/* En-tête du Dashboard Vendeur Abonné */}
      <div className={`p-6 rounded-3xl border backdrop-blur-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/60 border-white/10' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Store size={26} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">
              Dashboard Vendeur Pro • Espace Abonné
            </h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <ShieldCheck size={14} className="text-[#FF7A00]" /> Supervision IA Master & Gestion de Boutique Partenaire
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(255,122,0,0.3)] flex items-center gap-2 cursor-pointer hover:opacity-90 transition-all"
        >
          <Plus size={16} /> Ajouter un Produit
        </button>
      </div>

      {/* Cartes de Statistiques Globales */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-black/40 border border-white/10 flex items-center gap-4 shadow-xl">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Chiffre d'Affaires</p>
            <h4 className="text-xl font-black font-mono text-white">7 140 000 FCFA</h4>
            <span className="text-[10px] text-emerald-400 font-bold">+18.4% ce mois-ci</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-black/40 border border-white/10 flex items-center gap-4 shadow-xl">
          <div className="p-3 rounded-2xl bg-orange-500/20 text-[#FF7A00] border border-orange-500/30">
            <Package size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Articles en Vente</p>
            <h4 className="text-xl font-black font-mono text-white">{products.length} Actifs</h4>
            <span className="text-[10px] text-slate-400">Synchronisés avec la Boutique Pro</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-black/40 border border-white/10 flex items-center gap-4 shadow-xl">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Conformité IA</p>
            <h4 className="text-xl font-black font-mono text-white">100% Vérifié</h4>
            <span className="text-[10px] text-emerald-400 font-bold">Aucune anomalie détectée</span>
          </div>
        </div>
      </div>

      {/* Modale d'ajout de produit */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-6 relative ${
            isDarkMode ? 'bg-[#0A1F44] border-[#FF7A00]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
          }`}>
            <h3 className="text-lg font-bold uppercase tracking-wider">Ajouter un Produit Pro</h3>

            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Nom du produit</label>
                <input
                  type="text"
                  placeholder="Ex: Veste Tactique Pro..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none focus:border-[#FF7A00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Prix (FCFA)</label>
                  <input
                    type="number"
                    placeholder="45000"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none focus:border-[#FF7A00]"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Stock initial</label>
                  <input
                    type="number"
                    placeholder="20"
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none focus:border-[#FF7A00]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Catégorie</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none"
                >
                  <option value="Streetwear">Streetwear</option>
                  <option value="Accessoires">Accessoires</option>
                  <option value="Tech">Tech / Logiciel</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-xs font-bold uppercase hover:bg-white/20 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-90 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gestionnaire du Catalogue Pro */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Catalogue & Gestion des Stocks</h4>

        <div className="space-y-3">
          {products.map((prod) => (
            <div 
              key={prod.id}
              className={`p-4 rounded-2xl border backdrop-blur-xl flex flex-wrap items-center justify-between gap-4 transition-all ${
                isDarkMode ? 'bg-[#0A1F44]/80 border-white/10' : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30">
                    {prod.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">{prod.status}</span>
                </div>
                <h5 className="text-sm font-black text-white">{prod.name}</h5>
                <p className="text-xs text-slate-400 font-mono">Stock : {prod.stock} unités • Ventes : {prod.sales}</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase">Prix</p>
                  <p className="text-sm font-black font-mono text-[#FF7A00]">{prod.price.toLocaleString()} FCFA</p>
                </div>
                <button
                  onClick={() => handleDeleteProduct(prod.id)}
                  className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-all"
                  title="Supprimer du catalogue"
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