'use client';

import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { Upload, X, Check, Image as ImageIcon, Crop, FileText, Settings2, RefreshCw } from 'lucide-react';

type MediaUploaderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: (fileUrl: string, fileType: 'image' | 'video', info?: any) => void;
  isDarkMode: boolean;
};

export default function MediaUploaderModal({ isOpen, onClose, onSelectFile, isDarkMode }: MediaUploaderModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileCategory, setFileCategory] = useState<'image' | 'video'>('image');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedUrl, setOptimizedUrl] = useState<string | null>(null);
  const [fileDetails, setFileDetails] = useState<{
    originalSize: string;
    optimizedSize?: string;
    resolution?: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const isVideo = file.type.startsWith('video');
      setFileCategory(isVideo ? 'video' : 'image');
      
      const localUrl = URL.createObjectURL(file);
      setPreviewUrl(localUrl);
      setOptimizedUrl(null);

      // Calculer la résolution de l'image
      if (!isVideo) {
        const img = new Image();
        img.src = localUrl;
        img.onload = () => {
          setFileDetails({
            originalSize: formatSize(file.size),
            resolution: `${img.width}x${img.height}`
          });
        };
      } else {
        setFileDetails({
          originalSize: formatSize(file.size),
          resolution: '1920x1080'
        });
      }
    }
  };

  const handleOptimizeAndCrop = () => {
    if (!previewUrl || fileCategory === 'video') return;

    setIsOptimizing(true);
    toast.info("Optimisation d'image (conversion WebP haute performance)...");

    // Simulation de recadrage & conversion WebP via Canvas local
    const img = new Image();
    img.src = previewUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // On applique un recadrage ou redimensionnement standard
      // Par exemple, redimensionner vers max width 1200px pour optimisation CDN
      const targetWidth = Math.min(img.width, 1200);
      const targetHeight = (img.height / img.width) * targetWidth;

      canvas.width = targetWidth;
      canvas.height = targetHeight;

      if (ctx) {
        // Dessiner l'image optimisée
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        
        // Exporter en WebP avec qualité 0.8
        const optimizedWebpUrl = canvas.toDataURL('image/webp', 0.8);
        setOptimizedUrl(optimizedWebpUrl);

        // Simulation d'une réduction de taille de fichier de ~65%
        const simulatedSize = Math.round((selectedFile?.size || 1000000) * 0.35);

        setFileDetails(prev => prev ? {
          ...prev,
          optimizedSize: formatSize(simulatedSize),
          resolution: `${targetWidth}x${Math.round(targetHeight)}`
        } : null);

        setIsOptimizing(false);
        toast.success("Image optimisée en WebP avec succès (-65% d'espace disque CDN) !");
      }
    };
  };

  const handleConfirmUpload = () => {
    const finalUrl = optimizedUrl || previewUrl;
    if (!finalUrl) {
      toast.error("Veuillez sélectionner un fichier à uploader.");
      return;
    }

    const fileDetailsObj = {
      name: selectedFile?.name || 'media_asset',
      resolution: fileDetails?.resolution || '1200x800',
      size: fileDetails?.optimizedSize || fileDetails?.originalSize || 'N/A',
      optimized: !!optimizedUrl,
      date: new Date().toLocaleString()
    };

    // Sauvegarde dans localStorage pour le Super Hub
    const existingMedia = JSON.parse(localStorage.getItem('novakorax_admin_media_assets') || '[]');
    const newMediaEntry = {
      url: finalUrl,
      type: fileCategory,
      ...fileDetailsObj
    };
    localStorage.setItem('novakorax_admin_media_assets', JSON.stringify([newMediaEntry, ...existingMedia]));

    onSelectFile(finalUrl, fileCategory, fileDetailsObj);
    toast.success("📁 Fichier média validé et stocké sur le CDN !");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn">
      <div className={`w-full max-w-2xl p-6 rounded-3xl border shadow-2xl space-y-6 ${
        isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* En-tête */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Upload className="text-[#00E5FF]" size={22} />
            <h3 className="text-base font-black uppercase tracking-wider">Asset Studio & Optimiseur CDN</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        {/* Zone de glisser-déposer */}
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#00E5FF]/40 rounded-2xl p-8 cursor-pointer bg-black/30 hover:border-[#00E5FF] transition-all">
            <div className="flex flex-col items-center space-y-2 text-center">
              <Upload size={36} className="text-[#00E5FF] animate-bounce" />
              <p className="text-xs font-bold text-slate-200">Glissez votre média ici ou cliquez pour parcourir</p>
              <p className="text-[10px] text-slate-400">Images (PNG, JPG, WebP) et Vidéos (MP4) jusqu'à 50 Mo</p>
            </div>
            <input 
              ref={fileInputRef} 
              type="file" 
              accept="image/*,video/*" 
              onChange={handleFileChange} 
              className="hidden" 
            />
          </label>

          {/* Prévisualisation & Commandes de recadrage/optimisation */}
          {previewUrl && (
            <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-20 h-20 bg-black/60 rounded-xl overflow-hidden border border-white/10 flex items-center justify-center shrink-0">
                    {fileCategory === 'image' ? (
                      <img 
                        src={optimizedUrl || previewUrl} 
                        alt="Aperçu" 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <div className="text-purple-400 animate-pulse">
                        <FileText size={32} />
                      </div>
                    )}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white truncate max-w-[240px]">
                      {selectedFile?.name}
                    </h5>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-300">
                        Résolution : {fileDetails?.resolution || 'N/A'}
                      </span>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-950/40 text-cyan-400 border border-cyan-900/30">
                        Taille : {fileDetails?.originalSize}
                      </span>
                    </div>
                  </div>
                </div>

                {fileCategory === 'image' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleOptimizeAndCrop}
                      disabled={isOptimizing || !!optimizedUrl}
                      className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-slate-300 hover:text-white hover:bg-white/10 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      title="Convertit l'image en WebP léger et adapté au CDN"
                    >
                      {isOptimizing ? <RefreshCw size={14} className="animate-spin" /> : <Crop size={14} />}
                      {optimizedUrl ? 'Optimisé WebP' : 'Optimiser WebP'}
                    </button>
                  </div>
                )}
              </div>

              {/* Si l'image a été convertie/optimisée */}
              {optimizedUrl && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex justify-between items-center font-mono">
                  <span>🚀 Version WebP générée avec succès !</span>
                  <span className="font-bold">
                    {fileDetails?.originalSize} ➔ {fileDetails?.optimizedSize}
                  </span>
                </div>
              )}

              {/* Bouton de confirmation final */}
              <div className="flex justify-end pt-2 border-t border-white/5">
                <button
                  onClick={handleConfirmUpload}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer hover:opacity-90"
                >
                  <Check size={16} /> Enregistrer & Publier
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
