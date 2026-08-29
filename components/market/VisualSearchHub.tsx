'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Camera, Upload, Sparkles, Search, CheckCircle, ShoppingBag } from 'lucide-react';

type VisualSearchHubProps = {
  isDarkMode: boolean;
};

type MatchedProduct = {
  id: string;
  name: string;
  price: string;
  matchScore: number; // en %
  category: string;
};

export default function VisualSearchHub({ isDarkMode }: VisualSearchHubProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<MatchedProduct[] | null>(null);

  const handleSimulateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setSelectedImage(imageUrl);
      setResults(null);
      toast.success("📸 Image chargée avec succès ! Prêt pour l'analyse visuelle IA.");
    }
  };

  const handleCaptureFromCamera = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        toast.info("📷 Demande d'accès à la caméra...");
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        // Fermer le flux après vérification
        stream.getTracks().forEach(track => track.stop());
        toast.success("📷 Caméra autorisée ! Prenez votre photo.");
      }
    } catch (err: any) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        toast.error("⚠️ Accès à la caméra refusé. Vous pouvez toujours importer une photo depuis vos fichiers.");
      } else {
        toast.warn("💡 Caméra non disponible. Veuillez utiliser l'import de fichier.");
      }
    }
  };

  const handleRunVisualSearch = () => {
    if (!selectedImage) {
      toast.error("Veuillez d'abord importer ou capturer une image !");
      return;
    }

    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setResults([
        { id: 'prod-1', name: 'Hoodie Cyberpunk Novakorax Edition', price: '45 000 FCFA', matchScore: 97, category: 'Textile Streetwear' },
        { id: 'prod-2', name: 'Veste Tactique FHT Limitée', price: '65 000 FCFA', matchScore: 89, category: 'Collection Solidaire' },
        { id: 'prod-3', name: 'Casquette Noire Minimaliste', price: '15 000 FCFA', matchScore: 82, category: 'Accessoires' },
      ]);
      toast.success("✨ Analyse visuelle IA terminée : Correspondances trouvées dans le Market !");
    }, 2000);
  };

  return (
    <div className={`p-4 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 sm:space-y-8 transition-colors duration-500 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-500/25 to-pink-500/25 text-pink-400 border border-pink-500/40">
            <Camera size={28} />
          </div>
          <div>
            <h3 className="text-base sm:text-xl font-black uppercase tracking-wider">Recherche Visuelle par IA</h3>
            <p className="text-xs text-slate-400">Prenez en photo ou importez un article pour retrouver instantanément son équivalent dans le Market.</p>
          </div>
        </div>
      </div>

      {/* Zone d'import / Simulation photo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="p-6 rounded-3xl bg-black/40 border border-white/10 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-full h-48 rounded-2xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center relative overflow-hidden bg-black/50">
            {selectedImage ? (
              <img src={selectedImage} alt="Aperçu visuel" className="w-full h-full object-cover" />
            ) : (
              <div className="space-y-2 p-4">
                <Upload size={32} className="mx-auto text-pink-400" />
                <p className="text-xs text-slate-300 font-bold">Glissez une photo ou parcourez vos fichiers</p>
                <p className="text-[10px] text-slate-500">Formats supportés : PNG, JPG, WEBP</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 w-full">
            <button
              onClick={handleCaptureFromCamera}
              className="flex-1 px-3 py-3 rounded-xl bg-[#00E5FF]/20 hover:bg-[#00E5FF]/30 text-[#00E5FF] text-xs font-bold uppercase tracking-wider cursor-pointer border border-[#00E5FF]/40 flex items-center justify-center gap-1.5 transition-all"
            >
              <Camera size={14} /> Prendre une Photo
            </button>

            <label className="flex-1 px-3 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider cursor-pointer border border-white/10 flex items-center justify-center gap-1.5 transition-all">
              <Upload size={14} /> Importer Fichier
              <input type="file" accept="image/*" onChange={handleSimulateUpload} className="hidden" />
            </label>

            <button 
              onClick={handleRunVisualSearch}
              disabled={!selectedImage || isScanning}
              className="w-full sm:flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-md flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
            >
              <Sparkles size={14} className={isScanning ? 'animate-spin' : ''} />
              {isScanning ? 'Analyse en cours...' : 'Lancer Recherche IA'}
            </button>
          </div>
        </div>

        {/* Résultats de la recherche visuelle */}
        <div className="space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Search size={16} className="text-pink-400" /> Produits Correspondants
          </h4>

          {results === null ? (
            <div className="p-8 rounded-3xl bg-black/20 border border-white/5 text-center text-slate-500 text-xs italic">
              Importez une photo et lancez l'analyse pour afficher les articles similaires du Market.
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 rounded-3xl bg-black/25 border border-white/10 text-center text-slate-400 text-xs">
              Aucun produit similaire détecté dans le catalogue actuel.
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((prod) => (
                <div key={prod.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-white">{prod.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-pink-500/20 text-pink-300 border border-pink-500/30">
                        {prod.matchScore}% Match
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">{prod.category} • <span className="text-cyan-400 font-mono font-bold">{prod.price}</span></p>
                  </div>

                  <button 
                    onClick={() => toast.success(`🛒 Redirection vers la fiche article : ${prod.name}`)}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold cursor-pointer border border-white/10 flex items-center gap-1.5"
                  >
                    <ShoppingBag size={14} className="text-pink-400" /> Voir
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}