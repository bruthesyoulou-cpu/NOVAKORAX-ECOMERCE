'use client';

import React, { useState } from 'react';
import { Camera, Upload, X, Sparkles, CheckCircle2, RefreshCw, ShoppingBag, Box } from 'lucide-react';
import { toast } from 'sonner';

type VisualProduct = {
  id: string;
  title: string;
  price_fcfa: number;
  similarity: number;
  visual_tags?: string[];
  model_3d_url?: string;
  image?: string;
};

type VisualSearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct?: (product: any) => void;
  isDarkMode?: boolean;
};

export default function VisualSearchModal({
  isOpen,
  onClose,
  onSelectProduct,
  isDarkMode = true
}: VisualSearchModalProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<VisualProduct[]>([]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const b64 = reader.result as string;
      setSelectedImage(b64);
      runVisionSearch(b64);
    };
    reader.readAsDataURL(file);
  };

  const runVisionSearch = async (b64: string) => {
    setLoading(true);
    toast.info("👁️ IA Vision : Analyse des formes, textures et couleurs...");

    try {
      const res = await fetch('/api/ai/vision-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: b64 })
      });

      const data = await res.json();
      if (data.success && data.results) {
        setResults(data.results);
        toast.success(`🎉 ${data.results.length} vêtements similaires identifiés avec succès !`);
      } else {
        toast.error("Aucune correspondance visuelle exacte trouvée.");
      }
    } catch (err) {
      toast.error("Erreur d'analyse visuelle.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-3xl p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto ${
        isDarkMode ? 'bg-[#0E244E]/95 border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* EN-TÊTE */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-purple-500/20 text-[#00E5FF] border border-[#00E5FF]/40">
              <Camera size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-white to-[#FF7A00]">
                Recherche Visuelle IA par Photo
              </h3>
              <p className="text-xs text-slate-400 font-mono">Indexation HNSW Vectorielle & Distance Cosine</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* ZONE DE CAPTURE OU DE DÉPÔT D'IMAGE */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          
          <div className="md:col-span-1 space-y-3">
            {selectedImage ? (
              <div className="relative w-full h-48 rounded-2xl overflow-hidden border-2 border-[#00E5FF] shadow-lg group">
                <img src={selectedImage} alt="Scan IA" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <label className="px-3 py-1.5 rounded-xl bg-white/20 text-white text-xs font-bold backdrop-blur-md cursor-pointer hover:bg-white/30">
                    Changer
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
            ) : (
              <label className="w-full h-48 rounded-2xl border-2 border-dashed border-[#00E5FF]/50 bg-black/40 flex flex-col items-center justify-center p-4 gap-2 text-cyan-300 cursor-pointer hover:border-[#00E5FF] hover:bg-black/60 transition-all">
                <Upload size={32} className="text-[#00E5FF] animate-bounce" />
                <span className="text-xs font-bold text-center">Importez ou prenez une photo de vêtement</span>
                <span className="text-[10px] font-mono text-slate-400">Format JPG, PNG, WEBP</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            )}
          </div>

          {/* RÉSULTATS DE SIMILARITÉ VECTORIELLE */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase text-cyan-300 tracking-wider flex items-center gap-1.5">
                <Sparkles size={16} /> Articles Correspondants dans le Market
              </h4>
              {loading && <span className="text-xs font-mono text-amber-400 animate-pulse flex items-center gap-1"><RefreshCw size={12} className="animate-spin" /> Analyse pgvector...</span>}
            </div>

            {results.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                {results.map((item) => {
                  const matchPct = Math.round(item.similarity * 100);

                  return (
                    <div
                      key={item.id}
                      onClick={() => onSelectProduct && onSelectProduct(item)}
                      className="p-3.5 rounded-2xl border border-white/10 bg-black/40 hover:border-[#00E5FF]/60 transition-all cursor-pointer space-y-2 group relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          🎯 {matchPct}% Correspondance
                        </span>
                        {item.model_3d_url && (
                          <span className="text-[9px] font-mono text-purple-300 bg-purple-500/20 px-1.5 py-0.5 rounded border border-purple-500/30 flex items-center gap-1">
                            <Box size={10} /> 3D AR
                          </span>
                        )}
                      </div>

                      <h5 className="text-xs font-bold text-white group-hover:text-[#00E5FF] transition-colors">{item.title}</h5>
                      <p className="text-sm font-mono font-black text-[#FF7A00]">{item.price_fcfa.toLocaleString()} FCFA</p>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {(item.visual_tags || []).slice(0, 3).map((tag, tIdx) => (
                          <span key={tIdx} className="text-[8px] font-mono bg-white/5 text-slate-400 px-1.5 py-0.5 rounded">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 rounded-2xl border border-white/5 bg-black/20 text-center text-slate-400 text-xs font-mono">
                {loading ? "Calcul du vecteur de plongement en cours..." : "Importez une photo pour déclencher la recherche vectorielle HNSW."}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
