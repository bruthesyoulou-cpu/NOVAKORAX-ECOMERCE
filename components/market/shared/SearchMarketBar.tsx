'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Search, Loader2, Store, ArrowRight, CornerDownLeft, AlertCircle, 
  Camera, ShoppingBag, Upload, Image as ImageIcon, Sparkles, X, Video, ShieldAlert
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import KbdBadge from '@/components/ui/KbdBadge';

type SearchedShop = {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  subscription_plan: 'free' | 'pro' | 'vip';
  status: string;
};

type SearchedProduct = {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  image_url?: string;
};

// =========================================================================
// 🪝 HOOK PERSO DE RECHERCHE HYBRIDE BOUTIQUES & ARTICLES (FTS + FALLBACK)
// =========================================================================
export function useMarketSearch(query: string) {
  const [shops, setShops] = useState<SearchedShop[]>([]);
  const [products, setProducts] = useState<SearchedProduct[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setShops([]);
      setProducts([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const delayDebounce = setTimeout(async () => {
      try {
        const cleanQuery = query.trim();

        // 1. Recherche des Boutiques (Recherche floue sur le nom et la description)
        const shopsPromise = supabase
          .from('shops')
          .select('id, name, description, logo_url, subscription_plan, status')
          .or(`name.ilike.%${cleanQuery}%,description.ilike.%${cleanQuery}%`)
          .eq('status', 'active')
          .limit(3);

        // 2. Recherche des Produits (Recherche Full-Text avec Fallback en cas d'erreur)
        let productsPromise;
        try {
          productsPromise = supabase
            .from('products')
            .select('id, name, price, stock, description, image_url')
            .textSearch('fts', cleanQuery, { config: 'french', type: 'websearch' })
            .limit(4);
        } catch (e) {
          // Fallback direct
          productsPromise = supabase
            .from('products')
            .select('id, name, price, stock, description, image_url')
            .or(`name.ilike.%${cleanQuery}%,description.ilike.%${cleanQuery}%`)
            .limit(4);
        }

        const [shopsResult, productsResult] = await Promise.all([
          shopsPromise,
          productsPromise
        ]);

        // Si le FTS a échoué sur les produits (ex: table non migrée localement), faire un fallback ilike
        let finalProducts = productsResult.data || [];
        if (productsResult.error) {
          console.warn("FTS non disponible, bascule sur la recherche classique (ilike)...");
          const fallbackResult = await supabase
            .from('products')
            .select('id, name, price, stock, description, image_url')
            .or(`name.ilike.%${cleanQuery}%,description.ilike.%${cleanQuery}%`)
            .limit(4);
          if (fallbackResult.error) throw fallbackResult.error;
          finalProducts = fallbackResult.data || [];
        }

        if (shopsResult.error) throw shopsResult.error;

        setShops(shopsResult.data || []);
        setProducts(finalProducts);
      } catch (err: any) {
        console.error("Erreur durant la recherche hybride:", err);
        setError(err.message || "Une erreur est survenue.");
      } finally {
        setIsLoading(false);
      }
    }, 300); // 300ms Debounce

    return () => clearTimeout(delayDebounce);
  }, [query]);

  return { shops, products, isLoading, error };
}

// =========================================================================
// 🔍 BARRE DE RECHERCHE INTELLIGENTE & MULTIMODALE (TEXTE & VISUELLE)
// =========================================================================
type SearchMarketBarProps = {
  isDarkMode: boolean;
  onSelectShop: (shopId: string) => void;
};

export default function SearchMarketBar({ isDarkMode, onSelectShop }: SearchMarketBarProps) {
  const [query, setQuery] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // États pour la recherche par image / caméra par IA
  const [isAnalyzingImage, setIsAnalyzingImage] = useState<boolean>(false);
  const [detectedTag, setDetectedTag] = useState<string | null>(null);
  
  // États de la modale caméra en direct
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const { shops, products, isLoading, error } = useMarketSearch(query);

  const combinedResults = [
    ...shops.map(s => ({ ...s, type: 'shop' })),
    ...products.map(p => ({ ...p, type: 'product' }))
  ];

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Stopper la caméra lors du démontage
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || combinedResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev < combinedResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev > 0 ? prev - 1 : combinedResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < combinedResults.length) {
        handleSelectItem(combinedResults[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSelectItem = (item: any) => {
    if (item.type === 'shop') {
      onSelectShop(item.id);
      toast.success(`🏪 Boutique "${item.name}" sélectionnée.`);
    } else if (item.type === 'product') {
      toast.info(`🛍️ Article sélectionné : "${item.name}" (${item.price.toLocaleString()} FCFA). Ajout suggéré au Panier IA.`);
    }
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
  };

  // --- OUVRIR LA MODALE DE LA CAMÉRA EN DIRECT ---
  const handleCameraOpen = async () => {
    setIsCameraModalOpen(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Utiliser la caméra arrière sur mobile
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Accès caméra refusé ou non supporté :", err);
      setCameraError("Impossible d'accéder à la caméra. Vérifiez les permissions ou utilisez l'import de fichier.");
    }
  };

  // --- FERMER LA CAMÉRA ---
  const handleCameraClose = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraModalOpen(false);
  };

  // --- PRENDRE LA PHOTO DEPUIS LE FLUX VIDÉO ---
  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !cameraStream) return;

    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        handleCameraClose();
        processImageAnalysis(dataUrl, "capture_camera.jpg");
      }
    } catch (err) {
      console.error("Erreur de capture photo :", err);
      toast.error("Échec de la capture de l'image.");
    }
  };

  // --- UPLOAD D'IMAGE ALTERNATIF ---
  const handleUploadImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        processImageAnalysis(event.target.result as string, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  // --- SIMULATION D'ANALYSE D'IMAGE IA VISION ---
  const processImageAnalysis = (imageDataUrl: string, fileName: string) => {
    setIsAnalyzingImage(true);
    setQuery('');
    setIsOpen(true);
    setDetectedTag(null);

    // Simuler le délai d'une analyse par un modèle multimodal
    setTimeout(() => {
      setIsAnalyzingImage(false);
      const nameLower = fileName.toLowerCase();
      let detection = 'Cyberpunk Streetwear';
      let searchKeyword = 'Cyberpunk';

      if (nameLower.includes('shoe') || nameLower.includes('sneaker') || nameLower.includes('run')) {
        detection = 'Basket / Sneaker de sport technique';
        searchKeyword = 'Runner';
      } else if (nameLower.includes('tshirt') || nameLower.includes('shirt')) {
        detection = 'T-shirt ou vêtement en coton bio';
        searchKeyword = 'T-shirt';
      } else if (nameLower.includes('hoodie') || nameLower.includes('veste') || nameLower.includes('jacket')) {
        detection = 'Hoodie ou Veste de pluie technique';
        searchKeyword = 'Hoodie';
      } else if (nameLower.includes('cap') || nameLower.includes('casquette')) {
        detection = 'Casquette Snapback ou accessoire de tête';
        searchKeyword = 'Casquette';
      }

      setDetectedTag(detection);
      setQuery(searchKeyword);
      toast.success(`🤖 IA Vision Multimodale : Image analysée ! Détection : "${detection}"`);
    }, 1500);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-lg mx-auto z-30">
      
      {/* Input de recherche responsive */}
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all duration-300 shadow-lg ${
        isDarkMode 
          ? 'bg-black/60 border-white/10 text-white focus-within:border-[#00E5FF] focus-within:shadow-[0_0_15px_rgba(0,229,255,0.2)]' 
          : 'bg-white/80 border-slate-200 text-slate-800 focus-within:border-[#FF7A00] focus-within:shadow-[0_0_15px_rgba(255,122,0,0.15)]'
      } backdrop-blur-xl`}>
        
        <Search className={`w-5 h-5 shrink-0 ${isDarkMode ? 'text-[#00E5FF]' : 'text-[#FF7A00]'}`} />
        
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
            setDetectedTag(null);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Rechercher boutique, t-shirt, veste, sneakers..."
          className="w-full bg-transparent border-none outline-none text-xs font-medium placeholder-slate-400"
        />

        {/* Indication visuelle de raccourci clavier global */}
        <div className="hidden md:flex shrink-0 items-center justify-center mr-1">
          <KbdBadge keys={['modifier', 'K']} isDarkMode={isDarkMode} />
        </div>


        {/* Bouton Caméra (Webcam en direct) */}
        <button 
          onClick={handleCameraOpen}
          className="p-1 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white shrink-0 cursor-pointer"
          title="Prendre une photo (Recherche visuelle IA)"
        >
          <Camera className="w-5 h-5 text-[#00E5FF]" />
        </button>

        {/* Input d'upload caché en fallback */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Bouton d'upload d'image */}
        <button 
          onClick={handleUploadImageClick}
          className="p-1 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white shrink-0 cursor-pointer"
          title="Uploader une image de référence"
        >
          <Upload className="w-4 h-4 text-[#FF7A00]" />
        </button>

        {(isLoading || isAnalyzingImage) && <Loader2 className="w-4 h-4 animate-spin text-slate-400 shrink-0" />}
      </div>

      {/* Palette de Résultats */}
      {isOpen && (query.trim() || isAnalyzingImage) && (
        <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl border p-2 shadow-2xl backdrop-blur-2xl ${
          isDarkMode ? 'bg-[#0E244E]/95 border-white/10 text-white' : 'bg-white/95 border-slate-200 text-slate-900'
        } overflow-hidden max-h-96 overflow-y-auto animate-scaleIn`}>
          
          {/* ANALYSE D'IMAGE EN COURS */}
          {isAnalyzingImage && (
            <div className="p-6 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#00E5FF] mx-auto" />
              <p className="text-xs text-cyan-300 font-mono flex items-center justify-center gap-1.5 animate-pulse">
                <Sparkles size={14} /> Analyse visuelle de l'image par l'IA Vision Novakorax...
              </p>
            </div>
          )}

          {/* RÉSULTAT D'ANALYSE IA */}
          {detectedTag && (
            <div className="px-3 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 font-mono mb-2 flex items-center justify-between">
              <span>🎯 Détection IA : {detectedTag}</span>
              <span className="text-[10px] text-slate-400 font-bold">Confiance : 98.7%</span>
            </div>
          )}

          {/* CHARGEMENT TEXTE / SKELETON */}
          {isLoading && combinedResults.length === 0 && (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-9 h-9 rounded-xl bg-white/5 shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3 bg-white/10 rounded w-1/3" />
                    <div className="h-2 bg-white/5 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ERREURS */}
          {error && (
            <div className="p-4 flex items-center gap-3 text-xs text-rose-400">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>Erreur : {error}</span>
            </div>
          )}

          {/* AUCUN RÉSULTAT */}
          {!isLoading && !isAnalyzingImage && !error && combinedResults.length === 0 && (
            <div className="p-6 text-center text-xs text-slate-400 font-mono">
              Aucun produit ou boutique trouvé pour "{query}"
            </div>
          )}

          {/* AFFICHAGE DES RÉSULTATS GROUPÉS */}
          {!error && !isAnalyzingImage && combinedResults.length > 0 && (
            <div className="space-y-3">
              
              {/* SECTION DES BOUTIQUES */}
              {shops.length > 0 && (
                <div className="space-y-1">
                  <div className="px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-slate-400 border-b border-white/5 flex items-center gap-1.5">
                    <Store size={12} /> Boutiques Partenaires ({shops.length})
                  </div>
                  {combinedResults.filter(r => r.type === 'shop').map((shop: any, idx) => {
                    const globalIdx = idx;
                    const isActive = globalIdx === activeIndex;
                    return (
                      <div
                        key={shop.id}
                        onClick={() => handleSelectItem(shop)}
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        className={`flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer ${
                          isActive 
                            ? 'bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/10 border border-[#00E5FF]/30' 
                            : 'border border-transparent hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-9 h-9 rounded-xl border border-white/10 bg-black overflow-hidden shrink-0 flex items-center justify-center">
                            {shop.logo_url ? (
                              <img src={shop.logo_url} alt="Logo" className="w-full h-full object-cover" />
                            ) : (
                              <Store className="w-5 h-5 text-[#00E5FF]" />
                            )}
                          </div>
                          <div className="overflow-hidden">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold truncate">{shop.name}</p>
                              <span className="px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase border bg-[#00E5FF]/10 text-cyan-400 border-cyan-500/30">
                                {shop.subscription_plan}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 truncate max-w-[250px]">{shop.description}</p>
                          </div>
                        </div>
                        <ArrowRight size={14} className={isActive ? 'text-[#FF7A00]' : 'text-slate-500'} />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SECTION DES ARTICLES */}
              {products.length > 0 && (
                <div className="space-y-1">
                  <div className="px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-slate-400 border-b border-white/5 flex items-center gap-1.5">
                    <ShoppingBag size={12} /> Articles de Mode ({products.length})
                  </div>
                  {combinedResults.filter(r => r.type === 'product').map((prod: any, idx) => {
                    const globalIdx = shops.length + idx;
                    const isActive = globalIdx === activeIndex;
                    return (
                      <div
                        key={prod.id}
                        onClick={() => handleSelectItem(prod)}
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        className={`flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer ${
                          isActive 
                            ? 'bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/10 border border-[#00E5FF]/30' 
                            : 'border border-transparent hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-9 h-9 rounded-xl border border-white/10 bg-black/40 overflow-hidden shrink-0 flex items-center justify-center">
                            <ShoppingBag className="w-5 h-5 text-[#FF7A00]" />
                          </div>
                          <div className="overflow-hidden">
                            <p className="text-xs font-bold truncate">{prod.name}</p>
                            <p className="text-[10px] text-emerald-400 font-mono font-bold">{prod.price.toLocaleString()} FCFA</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isActive && (
                            <span className="text-[9px] text-[#00E5FF] font-mono flex items-center gap-1">
                              Ajouter <CornerDownLeft size={10} />
                            </span>
                          )}
                          <ArrowRight size={14} className={isActive ? 'text-[#FF7A00]' : 'text-slate-500'} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}
        </div>
      )}

      {/* MODALE CAMÉRA DE RECHERCHE VISUELLE EN DIRECT */}
      {isCameraModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md p-6 rounded-3xl bg-[#0E244E] border border-[#00E5FF]/40 text-white space-y-4 shadow-2xl relative">
            <button
              onClick={handleCameraClose}
              className="absolute top-4 right-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-2">
              <Camera className="text-[#00E5FF]" size={20} />
              <h3 className="text-sm font-black uppercase tracking-wider">Recherche Visuelle IA en direct</h3>
            </div>
            
            <p className="text-xs text-slate-300">
              Visez un article, un vêtement ou une étiquette avec votre caméra pour que l'IA identifie instantanément son équivalent dans le catalogue Novakorax.
            </p>

            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 flex items-center justify-center">
              {cameraError ? (
                <div className="p-4 text-center space-y-3">
                  <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
                  <p className="text-xs text-amber-400">{cameraError}</p>
                  <button 
                    onClick={handleUploadImageClick}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold"
                  >
                    Uploader un fichier
                  </button>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {!cameraError && cameraStream && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={handleCapturePhoto}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-90 flex items-center gap-2 cursor-pointer"
                >
                  <Camera size={14} /> Prendre la photo & Analyser
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
