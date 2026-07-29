'use client';

import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { Search, Mic, Camera, Sparkles, Filter, Heart, Tag, Store, ShoppingBag, ArrowRight, X, Star, ChevronDown, Check, RotateCcw } from 'lucide-react';

type SmartSearchMarketBarProps = {
  isDarkMode: boolean;
  onSelectStore?: (storeName: string, isOfficial: boolean) => void;
};

type ProductResult = {
  id: string;
  name: string;
  store: string;
  type: string;
  isOfficial: boolean;
  price: number;
  solidaire: boolean;
  rating: number;
  category: string;
  description: string;
};

export default function SmartSearchMarketBar({ isDarkMode, onSelectStore }: SmartSearchMarketBarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('tous');
  const [priceRange, setPriceRange] = useState(50000);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductResult | null>(null);

  // État local des favoris synchronisés en temps réel
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['sr-1']);

  const [productsList] = useState<ProductResult[]>([
    { id: 'sr-1', name: 'Veste Cyberpunk Collector FHT', store: 'Novakorax Official Flagship', type: 'Officiel Admin', isOfficial: true, price: 45000, solidaire: true, rating: 4.9, category: 'textile', description: 'Veste collector exclusive de la collection streetwear Novakorax, conçue pour soutenir la fondation.' },
    { id: 'sr-2', name: 'Hoodie Streetwear Pro', store: 'CyberStreet Wear', type: 'Boutique Pro', isOfficial: false, price: 25000, solidaire: false, rating: 4.8, category: 'textile', description: 'Hoodie premium ultra confortable proposé par notre partenaire Pro.' },
    { id: 'sr-3', name: 'Casquette Signature Solidaire', store: 'Heaven Terrence Foundation Store', type: 'Campagne FHT', isOfficial: true, price: 12000, solidaire: true, rating: 5.0, category: 'accessoires', description: 'Casquette officielle dont les bénéfices financent directement les actions de la FHT.' }
  ]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const categoriesList = [
    { id: 'tous', label: 'Toutes les catégories' },
    { id: 'textile', label: 'Textile & Vêtements' },
    { id: 'accessoires', label: 'Accessoires & Goodies' },
    { id: 'artisanat', label: 'Artisanat & Décoration' }
  ];

  const searchResults = productsList.filter(item => {
    const matchesQuery = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.store.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'tous' || item.category === selectedCategory;
    const matchesPrice = item.price <= priceRange;
    return matchesQuery && matchesCategory && matchesPrice;
  });

  const handleToggleFavorite = (product: ProductResult) => {
    if (favoriteIds.includes(product.id)) {
      setFavoriteIds(prev => prev.filter(id => id !== product.id));
      toast.info(`💔 "${product.name}" retiré de vos favoris.`);
    } else {
      setFavoriteIds(prev => [...prev, product.id]);
      toast.success(`❤️ "${product.name}" ajouté à vos favoris en temps réel !`);
      
      const currentFavs = JSON.parse(localStorage.getItem('novakorax_user_favorites') || '[]');
      if (!currentFavs.some((p: ProductResult) => p.id === product.id)) {
        localStorage.setItem('novakorax_user_favorites', JSON.stringify([...currentFavs, product]));
      }
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    toast.info("🧹 Recherche effacée.");
  };

  const handleResetAll = () => {
    setSearchTerm('');
    setSelectedCategory('tous');
    setPriceRange(50000);
    setIsFiltersOpen(false);
    setIsCategoryDropdownOpen(false);
    toast.success("🔄 Paramètres de recherche réinitialisés.");
  };

  const handleVoiceSearch = () => {
    toast.info("🎙️ Recherche vocale IA active : Dites votre recherche...");
    setTimeout(() => {
      setSearchTerm("Veste");
      toast.success("✨ IA a reconnu : 'Veste'");
    }, 1500);
  };

  const handleVisualSearch = () => {
    toast.success("📷 Recherche visuelle IA : Image analysée, similarités trouvées !");
    setSearchTerm("Collector");
  };

  return (
    <div className={`p-4 sm:p-6 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* Modal Popup Responsive de l'Article au clic sur "Voir" */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fadeIn">
          <div className={`w-full max-w-lg p-6 rounded-3xl border shadow-2xl space-y-6 relative ${
            isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
          }`}>
            <button 
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono bg-[#00E5FF]/20 text-cyan-300 uppercase">{selectedProduct.type}</span>
                {selectedProduct.solidaire && (
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 uppercase border border-purple-500/30">
                    Solidaire FHT 🤝
                  </span>
                )}
              </div>
              <h3 className="text-xl font-black uppercase tracking-wider">{selectedProduct.name}</h3>
              <p className="text-xs text-slate-400">Proposé par : <strong className="text-white">{selectedProduct.store}</strong></p>
            </div>

            <p className="text-xs text-slate-300 bg-black/30 p-4 rounded-2xl border border-white/10 leading-relaxed">
              {selectedProduct.description}
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-lg font-mono font-bold text-[#00E5FF]">{selectedProduct.price.toLocaleString()} FCFA</span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    if (onSelectStore) onSelectStore(selectedProduct.store, selectedProduct.isOfficial);
                    setSelectedProduct(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase cursor-pointer transition-all"
                >
                  Visiter la Boutique
                </button>
                <button 
                  onClick={() => {
                    toast.success(`🛒 "${selectedProduct.name}" ajouté au panier intelligent !`);
                    setSelectedProduct(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg"
                >
                  Ajouter au Panier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Barre de Recherche Principale (Responsive) */}
      <div className="space-y-3 relative" ref={dropdownRef}>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-[#00E5FF]">
              <Search size={18} />
            </span>
            <input 
              type="text" 
              placeholder="Rechercher un produit, une boutique officielle ou pro..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={() => setIsCategoryDropdownOpen(true)}
              className="w-full pl-11 pr-32 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-xs sm:text-sm text-white focus:border-[#00E5FF] outline-none shadow-inner transition-all cursor-text"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 gap-1.5">
              {searchTerm && (
                <button type="button" onClick={handleClearSearch} className="p-1.5 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 cursor-pointer" title="Effacer la recherche">
                  <X size={14} />
                </button>
              )}
              <button type="button" onClick={handleVoiceSearch} className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-[#00E5FF] cursor-pointer" title="Recherche vocale">
                <Mic size={16} />
              </button>
              <button type="button" onClick={handleVisualSearch} className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-[#FF7A00] cursor-pointer" title="Recherche visuelle">
                <Camera size={16} />
              </button>
            </div>
          </div>

          <button 
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className={`p-3.5 rounded-2xl border text-xs font-bold uppercase flex items-center gap-2 cursor-pointer transition-all ${
              isFiltersOpen ? 'bg-[#00E5FF] text-slate-950 border-[#00E5FF]' : 'bg-black/40 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Filter size={16} /> <span className="hidden sm:inline">Filtres</span>
          </button>

          <button 
            onClick={handleResetAll}
            className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-all"
            title="Réinitialiser la recherche"
          >
            <RotateCcw size={16} /> <span className="hidden md:inline">Reset</span>
          </button>
        </div>

        {/* Menu Dépliant des Catégories */}
        {isCategoryDropdownOpen && (
          <div className="absolute left-0 right-0 top-16 z-40 p-3 rounded-2xl bg-[#071630] border border-[#00E5FF]/40 shadow-2xl space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-1.5">
                <Sparkles size={14} /> Sélectionner une catégorie :
              </span>
              <button 
                onClick={() => setIsCategoryDropdownOpen(false)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
                title="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {categoriesList.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setIsCategoryDropdownOpen(false);
                    toast.info(`Catégorie filtrée : ${cat.label}`);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                    selectedCategory === cat.id 
                      ? 'bg-[#00E5FF] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.3)]' 
                      : 'bg-black/30 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span>{cat.label}</span>
                  {selectedCategory === cat.id && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Affichage en temps réel de la catégorie active */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] pt-1">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold uppercase">Catégorie active :</span>
            <button 
              onClick={() => setIsCategoryDropdownOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-[#00E5FF]/20 text-[#00E5FF] font-mono font-bold uppercase border border-[#00E5FF]/30 flex items-center gap-1 cursor-pointer hover:bg-[#00E5FF]/30 transition-all"
            >
              {categoriesList.find(c => c.id === selectedCategory)?.label || selectedCategory}
              <ChevronDown size={12} />
            </button>
          </div>

          <span className="text-slate-400 text-[10px]">Cliquez sur la barre de recherche pour changer de catégorie.</span>
        </div>
      </div>

      {/* Panneau de Filtres Avancés */}
      {isFiltersOpen && (
        <div className="p-4 rounded-2xl bg-black/50 border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-black uppercase text-[#00E5FF]">Filtres Dynamiques Market</h5>
            <button onClick={() => setSelectedCategory('tous')} className="text-[10px] text-slate-400 hover:text-white underline cursor-pointer">Réinitialiser</button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Prix Max ({priceRange.toLocaleString()} FCFA)</label>
              <input type="range" min="5000" max="100000" step="5000" value={priceRange} onChange={(e) => setPriceRange(Number(e.target.value))} className="w-full accent-[#00E5FF] cursor-pointer pt-2" />
            </div>
          </div>
        </div>
      )}

      {/* Résultats de la Recherche Instantanée avec Bouton Favoris Actif */}
      <div className="space-y-3 pt-2">
        <h5 className="text-[11px] font-black uppercase tracking-wider text-slate-400">
          Résultats unifiés ({searchResults.length} trouvés)
        </h5>

        {searchResults.length === 0 ? (
          <div className="p-6 rounded-2xl bg-black/20 border border-white/5 text-center text-xs text-slate-400">
            Aucun résultat trouvé.
          </div>
        ) : (
          <div className="space-y-2">
            {searchResults.map((res) => {
              const isFav = favoriteIds.includes(res.id);
              return (
                <div key={res.id} className="p-3.5 rounded-2xl bg-black/30 border border-white/10 flex flex-wrap items-center justify-between gap-4 hover:border-[#00E5FF]/40 transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-white">{res.name}</span>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-[#00E5FF]/20 text-cyan-300 uppercase">{res.type}</span>
                      {res.solidaire && (
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-purple-500/20 text-purple-300 uppercase border border-purple-500/30 flex items-center gap-1">
                          <Heart size={10} className="fill-current text-rose-400" /> Solidaire FHT
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Store size={12} className="text-[#FF7A00]" /> Vendeur : 
                      <button 
                        onClick={() => {
                          if (onSelectStore) onSelectStore(res.store, res.isOfficial);
                          toast.info(`Ouverture de la boutique : ${res.store}`);
                        }}
                        className="text-cyan-400 hover:underline font-bold cursor-pointer transition-colors"
                      >
                        {res.store} ↗
                      </button>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-[#00E5FF]">{res.price.toLocaleString()} FCFA</span>
                    
                    {/* Bouton Favoris interactif sur chaque carte */}
                    <button
                      onClick={() => handleToggleFavorite(res)}
                      className={`p-2 rounded-xl border cursor-pointer transition-all ${
                        isFav 
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.4)]' 
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                      title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                    >
                      <Heart size={16} className={isFav ? "fill-current text-rose-500" : ""} />
                    </button>

                    <button 
                      onClick={() => setSelectedProduct(res)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-[10px] uppercase cursor-pointer shadow-md"
                    >
                      Voir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}