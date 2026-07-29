'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Upload, Image as ImageIcon, Video, Radio, Glasses, ShieldCheck, Check, X, Wand2 } from 'lucide-react';

type MediaUploaderModalProps = {
  isDarkMode: boolean;
  isOpen: boolean;
  onClose: () => void;
  vendorPlan?: 'basic' | 'pro' | 'premium';
};

type MediaType = 'image' | 'video' | 'live' | 'ar';

export default function MediaUploaderModal({ isDarkMode, isOpen, onClose, vendorPlan = 'pro' }: MediaUploaderModalProps) {
  const [mediaType, setMediaType] = useState<MediaType>('image');
  const [promptText, setPromptText] = useState('');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error("Veuillez renseigner le titre de la publication.");
      return;
    }

    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      toast.success(`✨ Publication (${mediaType.toUpperCase()}) validée et optimisée par l'IA Market !`);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-2xl p-6 md:p-8 rounded-3xl border shadow-2xl relative space-y-6 text-white ${
        isDarkMode ? 'bg-[#0E244E]/95 border-[#00E5FF]/40' : 'bg-slate-950/95 border-[#00E5FF]/40'
      }`}>
        
        {/* Bouton de fermeture */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-all"
        >
          <X size={18} />
        </button>

        {/* En-tête */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Sparkles size={24} />
          </div>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider">
              Gestionnaire de Sources & Options IA
            </h3>
            <p className="text-xs text-slate-400">
              Supervisé par l'IA Market & IA Master Heaven Terrence (Anti-fraude & Conformité).
            </p>
          </div>
        </div>

        {/* Formulaire de publication */}
        <form onSubmit={handlePublish} className="space-y-6">
          
          {/* Sélection du format de publication */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-[#00E5FF] tracking-wider">Sélectionnez le format média :</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'image', label: 'Image', icon: ImageIcon },
                { id: 'video', label: 'Vidéo / Reels', icon: Video },
                { id: 'live', label: 'Live API', icon: Radio },
                { id: 'ar', label: '3D & AR', icon: Glasses },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setMediaType(item.id as MediaType)}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      mediaType === item.id ? 'bg-[#FF7A00] text-slate-950 font-black shadow-md border-transparent' : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon size={18} /> {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Options dynamiques selon le média */}
          <div className="space-y-4 p-4 rounded-2xl bg-black/50 border border-white/10">
            
            {mediaType === 'image' && (
              <div className="space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-300">Option 1 : Uploader une image</span>
                  <span className="text-[10px] text-cyan-400 font-mono">Gestionnaire de fichiers</span>
                </div>
                <div className="p-4 border-2 border-dashed border-white/20 rounded-xl text-center cursor-pointer hover:border-[#00E5FF] transition-all">
                  <Upload size={20} className="mx-auto text-[#00E5FF] mb-1" />
                  <span className="text-xs text-slate-300">Cliquer pour importer depuis l'appareil</span>
                </div>
                <div className="pt-2 space-y-1.5">
                  <span className="text-[11px] font-bold text-[#FF7A00]">Option 2 : Générer par Prompt IA Market</span>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Décrivez l'image souhaitée (ex: Veste streetwear cyberpunk...)"
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                    />
                    <button type="button" onClick={() => toast.success("✨ Image générée par l'IA Market !")} className="px-4 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs cursor-pointer">
                      <Wand2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {mediaType === 'video' && (
              <div className="space-y-3 animate-fadeIn text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-300">Option Vidéo & Reels IA</span>
                  <span className="text-[10px] text-amber-400 font-mono">Compression automatique active</span>
                </div>
                <div className="p-4 border-2 border-dashed border-white/20 rounded-xl text-center cursor-pointer hover:border-[#FF7A00] transition-all">
                  <Video size={20} className="mx-auto text-[#FF7A00] mb-1" />
                  <span className="text-slate-300">Importer une vidéo ou activer le montage automatique Reels</span>
                </div>
              </div>
            )}

            {mediaType === 'live' && (
              <div className="space-y-2 text-xs animate-fadeIn text-slate-300">
                <span className="font-bold text-purple-400">Diffusion Live Streaming (API Connect)</span>
                <p className="text-[11px] text-slate-400">Redirection vers votre compte TikTok ou flux externe intégré directement dans le Market. Sécurité supervisée par l'IA Master.</p>
                <button type="button" onClick={() => toast.success("🔴 Redirection et synchronisation du flux Live OK.")} className="w-full py-2.5 rounded-xl bg-purple-500 text-slate-950 font-black uppercase tracking-wider cursor-pointer">
                  Démarrer / Synchroniser le Live →
                </button>
              </div>
            )}

            {mediaType === 'ar' && (
              <div className="space-y-2 text-xs animate-fadeIn text-slate-300">
                <span className="font-bold text-emerald-400">Image Interactive 3D / AR (Réalité Augmentée)</span>
                <p className="text-[11px] text-slate-400">Importez un modèle 3D ou une image interactive pour permettre l'essai virtuel et la rotation à 360° par les clients.</p>
                <div className="p-3 border border-emerald-500/30 rounded-xl bg-emerald-500/10 text-emerald-300 font-mono text-center">
                  Compatibilité AR Validée par IA Market
                </div>
              </div>
            )}

          </div>

          {/* Informations de la publication */}
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-slate-300 font-bold">Titre / Description du produit</label>
              <input 
                type="text"
                placeholder="Ex: Veste Bomber Urban Pro - Édition Limitée"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-300 font-bold">Prix de vente direct (FCFA)</label>
              <input 
                type="number"
                placeholder="Ex: 65000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white font-mono"
              />
            </div>
          </div>

          {/* Bouton de validation */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-90 transition-all flex items-center justify-center gap-2"
            >
              {isGenerating ? "Publication & Supervision IA en cours..." : "Publier sur le Fil Social →"}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}