'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, Package, Plus, Trash2, Edit3, Truck, BarChart2, ShieldCheck, Check, Star, RefreshCw } from 'lucide-react';
import VendorAIHelper from './VendorAIHelper';

type VendorStoreManagerProps = {
  isDarkMode: boolean;
  isAdminBypass: boolean;
  vendorTier: 'basic' | 'pro' | 'premium';
};

type Product = {
  id: string;
  name: string;
  category: 'tshirt' | 'shoes' | 'electronics';
  price: number;
  stock: number;
  description: string;
  extraField: string; // Ex: Tailles pour tshirt, Pointures pour chaussures, Specs pour électronique
};

type DeliveryDriver = {
  id: string;
  name: string;
  phone: string;
  status: 'En course' | 'Disponible';
  location: string;
};

export default function VendorStoreManager({ isDarkMode, isAdminBypass, vendorTier }: VendorStoreManagerProps) {
  const [storeName, setStoreName] = useState<string>('Novakorax Official Store');
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'catalog' | 'orders' | 'drivers' | 'analytics' | 'ai'>('catalog');

  // État des produits avec formulaires dynamiques
  const [products, setProducts] = useState<Product[]>([
    { id: '1', name: 'T-shirt Cyberpunk 2026', category: 'tshirt', price: 25000, stock: 12, description: '100% Coton bio, design futuriste exclusif.', extraField: 'Tailles : S, M, L, XL | Couleur : Noir Mat' },
    { id: '2', name: 'Sneakers Korax Runner', category: 'shoes', price: 65000, stock: 5, description: 'Chaussures légères avec amorti intelligent.', extraField: 'Pointures : 40, 41, 42, 43 | Couleur : Blanc / Cyan' }
  ]);

  // Formulaire d'ajout de produit dynamique
  const [newProductName, setNewProductName] = useState<string>('');
  const [newProductCategory, setNewProductCategory] = useState<'tshirt' | 'shoes' | 'electronics'>('tshirt');
  const [newProductPrice, setNewProductPrice] = useState<number>(0);
  const [newProductStock, setNewProductStock] = useState<number>(10);
  const [newProductDesc, setNewProductDesc] = useState<string>('');
  const [newProductExtra, setNewProductExtra] = useState<string>('');

  // Livreurs partenaires
  const [drivers, setDrivers] = useState<DeliveryDriver[]>([
    { id: 'd1', name: 'Mamadou Diallo', phone: '+242 06 555 1234', status: 'En course', location: 'Quartier Centre-Ville (Tracking GPS)' },
    { id: 'd2', name: 'Junior Nzinga', phone: '+242 05 888 9012', status: 'Disponible', location: 'Entrepôt Hub Vendeur' }
  ]);
  const [newDriverName, setNewDriverName] = useState<string>('');
  const [newDriverPhone, setNewDriverPhone] = useState<string>('');

  const handleSaveStoreName = () => {
    setIsEditingName(false);
    toast.success(`✨ Nom de la boutique mis à jour : "${storeName}"`);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName || newProductPrice <= 0) {
      toast.error("Veuillez renseigner un nom et un prix valide !");
      return;
    }

    const newProd: Product = {
      id: Date.now().toString(),
      name: newProductName,
      category: newProductCategory,
      price: newProductPrice,
      stock: newProductStock,
      description: newProductDesc || 'Description affichée directement sur la boutique.',
      extraField: newProductExtra || (newProductCategory === 'tshirt' ? 'Tailles: M, L | Couleurs: Noir' : newProductCategory === 'shoes' ? 'Pointures: 42, 43' : 'Processeur Octa-Core')
    };

    setProducts([newProd, ...products]);
    setNewProductName('');
    setNewProductPrice(0);
    setNewProductDesc('');
    setNewProductExtra('');
    toast.success("🛍️ Produit ajouté avec succès et synchronisé avec le Market !");
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
    toast.info("Produit supprimé du catalogue.");
  };

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDriverName || !newDriverPhone) {
      toast.error("Nom et téléphone requis !");
      return;
    }
    const d: DeliveryDriver = {
      id: Date.now().toString(),
      name: newDriverName,
      phone: newDriverPhone,
      status: 'Disponible',
      location: 'Hub Central'
    };
    setDrivers([...drivers, d]);
    setNewDriverName('');
    setNewDriverPhone('');
    toast.success(`🚚 Livreur ${d.name} ajouté avec succès !`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête de la Boutique & Nom modifiable */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/30">
            <Store size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="px-3 py-1 rounded-xl bg-black/50 border border-[#00E5FF] text-white text-sm outline-none font-bold"
                  />
                  <button onClick={handleSaveStoreName} className="px-3 py-1 rounded-xl bg-[#00E5FF] text-slate-950 text-xs font-black">Valider</button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-black uppercase tracking-wider">{storeName}</h3>
                  <button onClick={() => setIsEditingName(true)} className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#00E5FF] cursor-pointer" title="Modifier le nom">
                    <Edit3 size={14} />
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Gestion de Boutique Synchronisée avec le Market • Formule : <span className="uppercase text-[#00E5FF] font-bold">{vendorTier}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5">
            <ShieldCheck size={14} /> Market Synchro
          </span>
        </div>
      </div>

      {/* Navigation interne Gestion de Boutique */}
      <div className="flex flex-wrap p-1 rounded-2xl bg-black/30 border border-white/10">
        <button onClick={() => setActiveTab('catalog')} className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'catalog' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🛍️ Catalogue & Formulaire</button>
        <button onClick={() => setActiveTab('orders')} className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'orders' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📦 Commandes & Suivi</button>
        <button onClick={() => setActiveTab('drivers')} className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'drivers' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🚚 Livreurs & GPS</button>
        <button onClick={() => setActiveTab('analytics')} className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'analytics' ? 'bg-purple-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📊 Chiffre d'Affaires</button>
        <button onClick={() => setActiveTab('ai')} className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'ai' ? 'bg-gradient-to-r from-purple-500 to-[#00E5FF] text-slate-950 shadow-md font-black' : 'text-slate-400 hover:text-white'}`}>✨ Assistant IA & Promos</button>
      </div>

      {/* Contenu des onglets */}
      <div className="pt-2">
        {activeTab === 'catalog' ? (
          <div className="space-y-6">
            
            {/* Formulaire d'ajout dynamique */}
            <form onSubmit={handleAddProduct} className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
              <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                <Plus size={16} /> Ajouter un Article au Catalogue Market
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Nom du produit</label>
                  <input type="text" placeholder="Ex: Veste Cyber" value={newProductName} onChange={(e) => setNewProductName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Catégorie (Formulaire Dynamique)</label>
                  <select value={newProductCategory} onChange={(e) => setNewProductCategory(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]">
                    <option value="tshirt">T-shirt / Textile (Tailles, Couleurs)</option>
                    <option value="shoes">Chaussures (Pointures, Couleurs)</option>
                    <option value="electronics">Électronique (Spécifications tech)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Prix (FCFA)</label>
                  <input type="number" placeholder="25000" value={newProductPrice || ''} onChange={(e) => setNewProductPrice(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Champs spécifiques ({newProductCategory})</label>
                  <input type="text" placeholder={newProductCategory === 'tshirt' ? 'Tailles: S, M, L | Couleur: Noir' : newProductCategory === 'shoes' ? 'Pointures: 41, 42, 43' : 'RAM 8Go, Stockage 256Go'} value={newProductExtra} onChange={(e) => setNewProductExtra(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Description affichée sur la boutique</label>
                  <input type="text" placeholder="Description visible par les clients..." value={newProductDesc} onChange={(e) => setNewProductDesc(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
                </div>
              </div>

              <button type="submit" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md">
                Enregistrer et Publier sur le Market
              </button>
            </form>

            {/* Liste des produits actuels */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Articles Actifs ({products.length})</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((p) => (
                  <div key={p.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h5 className="text-xs font-black text-white">{p.name}</h5>
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase">{p.category}</span>
                      </div>
                      <p className="text-[11px] text-slate-300">{p.description}</p>
                      <p className="text-[10px] text-slate-400 font-mono">⚡ {p.extraField}</p>
                      <div className="flex items-center gap-4 text-xs font-mono font-bold pt-1">
                        <span className="text-[#00E5FF]">{p.price.toLocaleString()} FCFA</span>
                        <span className="text-emerald-400">Stock : {p.stock} unités</span>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteProduct(p.id)} className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ) : activeTab === 'orders' ? (
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-[#FF7A00]">Suivi en Temps Réel des Commandes & Livraisons</h4>
            <p className="text-xs text-slate-300">Synchronisation parfaite avec l'espace de suivi du client :</p>
            
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-white">Commande #402</span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">En cours de livraison</span>
                  </div>
                  <p className="text-xs text-slate-300">Article : T-shirt Cyberpunk 2026 (1x) • Client : Marc D.</p>
                  <p className="text-[10px] text-emerald-400 font-mono">🚚 Attribué au livreur : Mamadou Diallo (Tracking GPS actif)</p>
                </div>
                <span className="text-xs font-bold font-mono text-[#00E5FF]">25 000 FCFA</span>
              </div>
            </div>
          </div>
        ) : activeTab === 'drivers' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black uppercase tracking-wider text-emerald-400">Gestion des Livreurs Partenaires & Tracking GPS</h4>
            </div>

            <form onSubmit={handleAddDriver} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-wrap items-end gap-4">
              <div className="flex-1 space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Nom du livreur</label>
                <input type="text" placeholder="Ex: Paul K." value={newDriverName} onChange={(e) => setNewDriverName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
              </div>
              <div className="flex-1 space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Téléphone</label>
                <input type="text" placeholder="+242..." value={newDriverPhone} onChange={(e) => setNewDriverPhone(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none" />
              </div>
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer">
                Ajouter Livreur
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {drivers.map((d) => (
                <div key={d.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-white">{d.name}</h5>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${d.status === 'Disponible' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'}`}>
                      {d.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">📞 {d.phone}</p>
                  <p className="text-[10px] text-cyan-300">📍 {d.location}</p>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'analytics' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">Chiffre d'Affaires du Jour</p>
                <h4 className="text-2xl font-black font-mono text-[#00E5FF]">315 000 FCFA</h4>
                <p className="text-[10px] text-emerald-400">+12% vs hier</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">Semaine en cours</p>
                <h4 className="text-2xl font-black font-mono text-[#FF7A00]">1 850 000 FCFA</h4>
                <p className="text-[10px] text-slate-300">Comparaison hebdomadaire stable</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-xs font-bold uppercase text-slate-400">Notes & Avis Clients</p>
                <div className="flex items-center gap-1 pt-1">
                  <Star size={16} className="text-amber-400 fill-current" />
                  <span className="text-lg font-black font-mono text-white">4.8 / 5.0</span>
                </div>
                <p className="text-[10px] text-slate-400">Basé sur 42 avis vérifiés</p>
              </div>
            </div>
          </div>
        ) : (
          <VendorAIHelper isDarkMode={isDarkMode} isAdminBypass={isAdminBypass} vendorTier={vendorTier} />
        )}
      </div>

    </div>
  );
}