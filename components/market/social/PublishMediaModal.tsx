'use client';

import React, { useState, useEffect } from 'react';
import { X, UploadCloud, Video, Sparkles, Loader2, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

type PublishMediaModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function PublishMediaModal({ isOpen, onClose }: PublishMediaModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [caption, setCaption] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [mediaType, setMediaType] = useState<'video_reel' | 'image'>('video_reel');

  // Preview local de la vidéo
  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Veuillez sélectionner une vidéo ou image.');
      return;
    }
    if (!selectedProductId) {
      toast.error('Veuillez taguer un vêtement pour l\'achat direct.');
      return;
    }

    setIsUploading(true);
    try {
      // 1. Upload vers le Bucket
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `reels/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file);

      if (uploadError) {
        toast.error(`Erreur d'upload: ${uploadError.message}`);
        setIsUploading(false);
        return;
      }

      // 2. Récupérer l'URL publique
      const { data: publicUrlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      const publicUrl = publicUrlData.publicUrl;

      // 3. Insérer en BDD
      const { error: rpcError } = await supabase.rpc('publish_social_video_reel', {
        p_media_url: publicUrl,
        p_caption: caption,
        p_product_id: selectedProductId,
        p_media_type: mediaType
      });

      if (rpcError) {
        toast.error(`Erreur BDD: ${rpcError.message}`);
        setIsUploading(false);
        return;
      }

      toast.success("Publication réussie ! Propulsée dans le fil d'actualité.");
      onClose();
    } catch (err) {
      toast.error("Erreur inattendue.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-2xl bg-[#0A101D] border border-[#00E5FF]/30 rounded-3xl p-6 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
          <X size={24} />
        </button>

        <h3 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2 mb-6">
          <Sparkles className="text-[#00E5FF]" /> Publier un Média / Reel
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Format Selection */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setMediaType('video_reel')}
              className={`flex-1 p-3 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-wider transition-colors ${
                mediaType === 'video_reel' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/50' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
              }`}
            >
              <Video size={16} /> Vidéo Reel
            </button>
            <button
              type="button"
              onClick={() => setMediaType('image')}
              className={`flex-1 p-3 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-wider transition-colors ${
                mediaType === 'image' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/50' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
              }`}
            >
              <ImageIcon size={16} /> Photo
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Colonne 1: Fichier */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#00E5FF] uppercase">1. Importer le fichier (Max 50 Mo)</label>
              <div className="h-64 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden bg-white/5">
                {previewUrl ? (
                  mediaType === 'video_reel' ? (
                    <video src={previewUrl} autoPlay loop muted className="w-full h-full object-cover" />
                  ) : (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-500">
                    <UploadCloud size={32} />
                    <span className="text-xs font-bold uppercase">Parcourir</span>
                  </div>
                )}
                <input 
                  type="file" 
                  accept={mediaType === 'video_reel' ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp"}
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>

            {/* Colonne 2: Méta-données */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#00E5FF] uppercase">2. Vêtement à taguer (1-Clic)</label>
                <select 
                  required
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/10 text-white text-sm focus:border-[#00E5FF] outline-none"
                >
                  <option value="" disabled>Sélectionner un article du catalogue...</option>
                  <option value="prod-1">Veste Bomber "Urban Pro" (65 000 F)</option>
                  <option value="prod-2">Sneakers "Neon Run" (120 000 F)</option>
                  <option value="prod-3">Casquette Snapback "Solaris" (18 500 F)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#00E5FF] uppercase">3. Légende / Description</label>
                <textarea 
                  required
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Décrivez votre flow..."
                  className="w-full h-32 p-3 rounded-xl bg-black/50 border border-white/10 text-white text-sm focus:border-[#00E5FF] outline-none resize-none"
                />
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isUploading}
            className="w-full py-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isUploading ? <><Loader2 size={18} className="animate-spin" /> Téléversement en cours...</> : 'Propulser le Reel'}
          </button>
        </form>
      </div>
    </div>
  );
}
