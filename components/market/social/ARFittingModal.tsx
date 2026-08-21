'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Camera, X, Play, Pause, ShoppingBag, ShieldAlert, Sparkles, Sliders, RotateCw, Trash2, Maximize2, Zap, Check } from 'lucide-react';
import ResponsiveModal from '@/components/layout/ResponsiveModal';
import type { ReelProduct } from './ReelsViewer';


type ARFittingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  selectedProduct: ReelProduct | null;
};

export default function ARFittingModal({ isOpen, onClose, isDarkMode, selectedProduct }: ARFittingModalProps) {
  // États de la caméra
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isWebcamOn, setIsWebcamOn] = useState<boolean>(false);

  // Contrôles AR
  const [size, setSize] = useState<'S' | 'M' | 'L' | 'XL'>('M');
  const [scale, setScale] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [color, setColor] = useState<string>('cyan');
  
  // États d'IA
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [calibrationDone, setCalibrationDone] = useState<boolean>(false);
  const [showWireframe, setShowWireframe] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      // Démarrage automatique de la calibration IA
      handleAICalibration();
    } else {
      stopWebcam();
    }
    return () => {
      stopWebcam();
    };
  }, [isOpen]);

  const startWebcam = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480, facingMode: 'user' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsWebcamOn(true);
      toast.success("📷 Caméra activée ! Alignez votre buste avec le repère.");
    } catch (err) {
      console.warn("Impossible d'activer la webcam :", err);
      toast.error("Webcam inaccessible ou bloquée. Lancement de l'avatar 3D de simulation.");
    }
  };

  const stopWebcam = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setStream(null);
    setIsWebcamOn(false);
  };

  const handleAICalibration = () => {
    setIsCalibrating(true);
    setCalibrationDone(false);
    toast.info("🤖 IA Theresa : Scan tridimensionnel de votre morphologie en cours...");

    setTimeout(() => {
      setIsCalibrating(false);
      setCalibrationDone(true);
      toast.success("✨ Calibration AR Réussie ! Mannequin virtuel aligné sur vos épaules.");
    }, 2000);
  };

  const handleAddToCart = () => {
    if (!selectedProduct) return;

    const savedCart = localStorage.getItem('novakorax_user_cart');
    let cart: any[] = [];
    if (savedCart) {
      try {
        cart = JSON.parse(savedCart);
      } catch (e) {
        console.error(e);
      }
    }

    const itemName = `${selectedProduct.name} - AR Fitted (${size}, ${color.toUpperCase()})`;
    const existing = cart.find(item => item.name === itemName);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: `cart-ar-${Date.now()}`,
        name: itemName,
        price: selectedProduct.price,
        quantity: 1,
        storeOrigin: selectedProduct.storeOrigin,
        category: selectedProduct.category
      });
    }

    localStorage.setItem('novakorax_user_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('novakorax_cart_updated'));

    toast.success(`✨ AR Fitting : "${itemName}" ajouté au Panier avec votre morphologie ajustée !`);
    onClose();
  };

  if (!isOpen || !selectedProduct) return null;

  // Calcul du scale du vêtement selon la taille sélectionnée
  const sizeScaleFactor = {
    'S': 0.85,
    'M': 1.0,
    'L': 1.15,
    'XL': 1.3
  }[size];

  const appliedScale = scale * sizeScaleFactor;

  return (
    <ResponsiveModal
      isOpen={isOpen && !!selectedProduct}
      onClose={onClose}
      title="Cabine AR 3D — Essayage Virtuel"
      isDarkMode={isDarkMode}
      maxWidth="max-w-5xl"
      mobileMaxHeight="95dvh"
    >
      <div className={`flex flex-col md:flex-row overflow-hidden ${
        isDarkMode ? 'text-white' : 'text-slate-900'
      }`}>

        
        {/* Panneau Gauche : Vue 3D / Caméra AR */}
        <div className="flex-1 relative bg-black/90 aspect-[4/3] md:aspect-auto min-h-[350px] md:h-[550px] flex items-center justify-center overflow-hidden border-r border-white/10">
          
          {/* Flux Webcam ou Mannequin Synthétique */}
          {isWebcamOn ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0F1E36] to-[#040D1A]">
              {/* Silhouette néon en fil de fer */}
              <div className="w-60 h-80 rounded-full border-2 border-dashed border-cyan-500/20 flex flex-col items-center justify-center animate-pulse">
                <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase">Caméra de simulation</span>
                <span className="text-[8px] text-slate-500 font-mono pt-1">Buste virtuel 3D actif</span>
              </div>
            </div>
          )}

          {/* Grille de scan IA Vert (Calibration) */}
          {isCalibrating && (
            <div className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center bg-cyan-950/20">
              <div className="w-72 h-72 border border-cyan-400/40 rounded-full animate-ping absolute" />
              <div className="w-80 h-96 border-2 border-dashed border-[#00E5FF] rounded-3xl animate-pulse relative flex flex-col items-center justify-between p-4">
                <span className="text-[10px] font-mono text-[#00E5FF] bg-black/80 px-2 py-0.5 rounded border border-[#00E5FF]/40 uppercase tracking-widest">
                  Analyse Corporelle...
                </span>
                <div className="flex flex-wrap justify-center gap-4 opacity-75">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-bounce" />
                </div>
                <span className="text-[10px] font-mono text-[#00E5FF] bg-black/80 px-2 py-0.5 rounded border border-[#00E5FF]/40">
                  Détection des épaules...
                </span>
              </div>
            </div>
          )}

          {/* Repère IA d'alignement */}
          {showWireframe && !isCalibrating && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
              {/* Ligne d'horizon des épaules */}
              <div className="absolute w-72 border-t border-dashed border-[#00E5FF]/30 flex justify-between" style={{ transform: 'translateY(-30px)' }}>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 -mt-1"></span>
                <span className="text-[8px] font-mono text-cyan-400 bg-black/60 px-1 rounded -mt-3">Axe Épaules IA</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 -mt-1"></span>
              </div>
            </div>
          )}

          {/* Overlay Vêtement 3D interactif superposé */}
          <div 
            className="absolute z-10 transition-transform duration-75 ease-out select-none cursor-grab active:cursor-grabbing flex flex-col items-center justify-center"
            style={{
              transform: `translate(${offsetX}px, ${offsetY}px) rotate(${rotation}deg) scale(${appliedScale})`,
            }}
          >
            {/* Rendu 3D simulé : Image produit avec filtres CSS interactifs */}
            <div className="relative group">
              <img
                src={selectedProduct.image}
                alt="Produit AR"
                className="w-48 h-48 object-contain drop-shadow-[0_0_20px_rgba(0,229,255,0.7)] transition-all"
                style={{
                  filter: color === 'orange' 
                    ? 'hue-rotate(30deg) saturate(1.2)' 
                    : color === 'magenta' 
                    ? 'hue-rotate(120deg) saturate(1.5)' 
                    : 'none'
                }}
              />
              <div className="absolute inset-0 border border-cyan-400/40 rounded-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-[9px] font-mono text-cyan-300 bg-slate-900/90 px-1.5 py-0.5 rounded border border-cyan-400/20">
                  Ajustement Manuel
                </span>
              </div>
            </div>
          </div>

          {/* Boutons d'activation Caméra en bas */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-20">
            <button
              onClick={() => {
                if (isWebcamOn) stopWebcam();
                else startWebcam();
              }}
              className="px-4 py-2 rounded-xl bg-black/85 backdrop-blur-xl border border-white/20 text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer text-white hover:bg-black/95 transition-all"
            >
              <Camera size={14} className="text-[#00E5FF]" />
              {isWebcamOn ? "Couper Caméra" : "Activer Webcam"}
            </button>

            <button
              onClick={handleAICalibration}
              disabled={isCalibrating}
              className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-cyan-500/30 transition-all cursor-pointer"
            >
              <Sparkles size={13} className="animate-spin-slow" />
              Recalibrer
            </button>
          </div>
        </div>

        {/* Panneau Droit : Paramètres de configuration */}
        <div className="w-full md:w-[360px] p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            
            {/* Header de la modale */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest block">
                  Cabine d'Essayage Virtuelle AR
                </span>
                <h3 className="text-base font-black uppercase tracking-wider mt-1">
                  {selectedProduct.name}
                </h3>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Sélecteur de taille */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-slate-400 block">Taille virtuelle :</label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['S', 'M', 'L', 'XL'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setSize(t);
                      toast.success(`Coupe réajustée sur la taille ${t}`);
                    }}
                    className={`py-2 rounded-xl font-mono text-xs font-bold cursor-pointer transition-all border ${
                      size === t
                        ? 'bg-gradient-to-r from-[#00E5FF] to-purple-500 border-none text-slate-950 shadow-md'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Ajustements Manuels de Position */}
            <div className="space-y-3.5 p-3 rounded-2xl bg-black/40 border border-white/5">
              <span className="text-[10px] uppercase font-bold text-cyan-400 flex items-center gap-1.5 font-mono">
                <Sliders size={12} /> calibration Manuelle (Drapeur AR)
              </span>

              {/* Échelle */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>Échelle du modèle 3D :</span>
                  <span>{Math.round(appliedScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.8"
                  step="0.05"
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Position Y */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>Axe vertical (Hauteur) :</span>
                  <span>{offsetY}px</span>
                </div>
                <input
                  type="range"
                  min="-150"
                  max="150"
                  step="5"
                  value={offsetY}
                  onChange={(e) => setOffsetY(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Position X */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>Axe horizontal (Alignement) :</span>
                  <span>{offsetX}px</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  step="5"
                  value={offsetX}
                  onChange={(e) => setOffsetX(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Réinitialiser */}
              <button
                onClick={() => {
                  setScale(1);
                  setOffsetY(0);
                  setOffsetX(0);
                  setRotation(0);
                  setSize('M');
                  toast.info("Ajustements réinitialisés.");
                }}
                className="w-full py-1 text-[9px] font-mono uppercase bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 rounded-lg transition-all cursor-pointer"
              >
                Réinitialiser les coordonnées
              </button>
            </div>

            {/* Palette de couleurs AR */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-slate-400 block">Coloris AR disponible :</label>
              <div className="flex gap-2">
                {[
                  { name: 'cyan', class: 'bg-[#00E5FF]' },
                  { name: 'orange', class: 'bg-[#FF7A00]' },
                  { name: 'magenta', class: 'bg-[#FF007A]' }
                ].map((col) => (
                  <button
                    key={col.name}
                    onClick={() => {
                      setColor(col.name);
                      toast.success(`Simulation de teinte ${col.name} activée`);
                    }}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all ${col.class} ${
                      color === col.name ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60'
                    }`}
                  >
                    {color === col.name && <Check size={12} className="text-slate-950 font-bold" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Repère corporel */}
            <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Afficher les repères IA</span>
              <input
                type="checkbox"
                checked={showWireframe}
                onChange={() => setShowWireframe(!showWireframe)}
                className="w-4 h-4 rounded border-gray-300 text-cyan-500 focus:ring-cyan-400 bg-slate-950 cursor-pointer"
              />
            </div>

          </div>

          {/* Validation & Achat */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Prix unitaire</span>
              <span className="font-mono font-bold text-[#FF7A00]">{selectedProduct.price.toLocaleString()} FCFA</span>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isCalibrating}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] via-purple-600 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ShoppingBag size={15} />
              Ajouter au panier avec cette coupe
            </button>
          </div>

        </div>

      </div>
    </ResponsiveModal>
  );
}

