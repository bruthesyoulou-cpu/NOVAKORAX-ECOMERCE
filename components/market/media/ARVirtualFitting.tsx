'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Camera, Sparkles, ShoppingBag, RefreshCw, Layers, CheckCircle2, Bot, Sliders } from 'lucide-react';

type ARItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  previewColor: string;
};

type ARVirtualFittingProps = {
  isDarkMode: boolean;
};

export default function ARVirtualFitting({ isDarkMode }: ARVirtualFittingProps) {
  const [selectedArticle, setSelectedArticle] = useState<ARItem>({
    id: 'ar-1',
    name: 'Hoodie Oversize Cyberpunk Cyan',
    category: 'Textile Streetwear',
    price: 95000,
    previewColor: 'from-cyan-500/30 to-blue-600/30'
  });

  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [arActive, setArActive] = useState<boolean>(true);

  const catalogItems: ARItem[] = [
    { id: 'ar-1', name: 'Hoodie Oversize Cyberpunk Cyan', category: 'Textile Streetwear', price: 95000, previewColor: 'from-cyan-500/30 to-blue-600/30' },
    { id: 'ar-2', name: 'Casquette Snapback Solar Pro', category: 'Accessoire', price: 18500, previewColor: 'from-amber-500/30 to-orange-600/30' },
    { id: 'ar-3', name: 'Veste Technique Novakorax Blackout', category: 'Outerwear', price: 125000, previewColor: 'from-purple-500/30 to-slate-900/30' }
  ];

  const handleSwitchItem = (item: ARItem) => {
    setSelectedArticle(item);
    toast.info(`🕶️ Essayage AR mis à jour : ${item.name}`);
  };

  const handleRecalibrateAR = () => {
    setIsCalibrating(true);
    toast.info("🤖 IA Master : Recalibrage de la grille morphologique 3D en cours...");

    setTimeout(() => {
      setIsCalibrating(false);
      toast.success("✨ Calibrage AR réussi ! Ajustement parfait de l'overlay textile.");
    }, 1200);
  };

  const handleAddToCartFromAR = () => {
    toast.success(`🛍️ "${selectedArticle.name}" (${selectedArticle.price.toLocaleString()} FCFA) ajouté au panier depuis l'essayage AR !`);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-purple-500/25 text-[#00E5FF] border border-[#00E5FF]/30">
            <Camera size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Cabine d'Essayage AR (Réalité Augmentée)</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 uppercase border border-[#00E5FF]/30">
                3D Live Overlay ⚡
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Essayez virtuellement les collections Novakorax en temps réel via votre caméra.
            </p>
          </div>
        </div>

        <button
          onClick={handleRecalibrateAR}
          disabled={isCalibrating}
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-bold uppercase tracking-wider cursor-pointer transition-all flex items-center gap-2"
        >
          {isCalibrating ? (
            <>
              <RefreshCw size={15} className="animate-spin text-[#00E5FF]" />
              <span>Calibrage...</span>
            </>
          ) : (
            <>
              <Sliders size={15} />
              <span>Recalibrer IA 3D</span>
            </>
          )}
        </button>
      </div>

      {/* Grille principale : Caméra AR Simulée + Sélecteur d'articles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Visualiseur Caméra AR (2 colonnes) */}
        <div className="lg:col-span-2 relative rounded-3xl overflow-hidden border border-white/10 bg-black/70 aspect-[4/3] flex items-center justify-center shadow-2xl">
          
          {/* Simulation du flux caméra & overlay 3D */}
          <div className={`absolute inset-0 bg-gradient-to-br ${selectedArticle.previewColor} opacity-70 flex flex-col items-center justify-center p-6 text-center space-y-3 transition-all duration-500`}>
            
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#00E5FF] shadow-lg animate-pulse">
              <Sparkles size={32} />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest">[ Caméra AR Active - Tracking Visage & Buste ]</span>
              <h4 className="text-lg font-black text-white">{selectedArticle.name}</h4>
              <p className="text-xs font-mono text-emerald-400 font-bold">{selectedArticle.price.toLocaleString()} FCFA</p>
            </div>

            <button
              onClick={handleAddToCartFromAR}
              className="mt-4 px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl hover:opacity-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <ShoppingBag size={16} /> Ajouter au Panier depuis l'AR
            </button>
          </div>

          {/* Badge IA Master en haut à gauche */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] text-purple-300 font-mono">
            <Bot size={13} className="text-[#00E5FF]" /> Rendu 3D optimisé par IA Master
          </div>
        </div>

        {/* Sélecteur d'articles pour essayage instantané */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Layers size={15} className="text-[#FF7A00]" /> Catalogue Essayage AR
          </h4>

          <div className="space-y-2.5">
            {catalogItems.map((item) => {
              const isSelected = selectedArticle.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSwitchItem(item)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected 
                      ? 'bg-[#00E5FF]/10 border-[#00E5FF] text-white shadow-[0_0_15px_rgba(0,229,255,0.2)]' 
                      : 'bg-black/40 border-white/10 text-slate-300 hover:bg-black/60'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase text-slate-400">{item.category}</span>
                    <h5 className="text-xs font-bold">{item.name}</h5>
                    <p className="text-[11px] font-mono text-cyan-400 font-bold">{item.price.toLocaleString()} FCFA</p>
                  </div>

                  {isSelected && (
                    <div className="p-1.5 rounded-full bg-[#00E5FF]/20 text-[#00E5FF]">
                      <CheckCircle2 size={16} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-slate-400 space-y-1">
            <p className="font-bold text-slate-300">💡 Astuce IA :</p>
            <p>Assurez-vous d'avoir un éclairage frontal optimal pour un rendu d'overlay textile ultra-réaliste.</p>
          </div>
        </div>

      </div>

    </div>
  );
}