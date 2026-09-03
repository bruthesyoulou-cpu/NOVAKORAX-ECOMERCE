'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, Box, ShoppingCart, Loader2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';
import { toast } from 'sonner';
import Script from 'next/script';

declare global {
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
          src?: string;
          'ios-src'?: string;
          ar?: boolean;
          'ar-modes'?: string;
          'camera-controls'?: boolean;
          'auto-rotate'?: boolean;
          'shadow-intensity'?: string;
          exposure?: string;
          class?: string;
          onLoad?: () => void;
        };
      }
    }
  }
  // Fallback for some TS configs
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': any;
    }
  }
}

type ARVirtualFittingProps = {
  product: any;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: any, size: string) => void;
  isDarkMode: boolean;
};

export default function ARVirtualFitting({ product, isOpen, onClose, onAddToCart, isDarkMode }: ARVirtualFittingProps) {
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
  const sessionStartTime = useRef<number>(0);
  const [isArActive, setIsArActive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Détection basique du type d'appareil
  const isIos = typeof window !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = typeof window !== 'undefined' && /Android/.test(navigator.userAgent);

  useEffect(() => {
    if (isOpen) {
      sessionStartTime.current = Date.now();
      // On simule le chargement du modèle lourd 3D
      const timer = setTimeout(() => setLoading(false), 800);
      return () => clearTimeout(timer);
    } else {
      setLoading(true);
    }
  }, [isOpen]);

  const handleClose = async (wasAddedToCart: boolean = false) => {
    triggerHapticClick();
    
    // Télémétrie : Enregistrement de la session spatiale
    const sessionDuration = Math.floor((Date.now() - sessionStartTime.current) / 1000);
    
    try {
      const { error } = await supabase.rpc('log_ar_session_telemetry', {
        p_product_id: product.id,
        p_session_mode: isArActive ? 'webxr_ar' : 'webgl_3d',
        p_device_type: isIos ? 'mobile_ios' : 'mobile_android',
        p_size: selectedSize,
        p_duration_sec: sessionDuration,
        p_converted: wasAddedToCart
      });
      // Erreur ignorée silencieusement si la télémétrie échoue, pas de `.catch()`
    } catch (err) {}

    onClose();
  };

  const handleAddToCart = () => {
    triggerHapticClick();
    onAddToCart(product, selectedSize);
    handleClose(true);
  };

  if (!isOpen) return null;

  return (
    <>
      <Script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js" strategy="lazyOnload" />
      <div className="fixed inset-0 bg-black/90 backdrop-blur-3xl z-[200] flex flex-col items-center justify-center animate-fadeIn">
        
        {/* Header Modal */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-[201] bg-gradient-to-b from-black/80 to-transparent">
        <div>
          <h2 className="text-white text-xl font-black uppercase tracking-wider">{product.name}</h2>
          <p className="text-[#00E5FF] text-xs font-mono font-bold flex items-center gap-2 mt-1">
            <Box size={14} /> IMMERSION 360° {isIos ? '(USZD)' : '(GLB)'}
          </p>
        </div>
        <button 
          onClick={() => handleClose(false)} 
          className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-md"
        >
          <X size={24} />
        </button>
      </div>

      {/* Moteur 3D WebGL / WebXR */}
      <div className="relative w-full h-[65vh] flex items-center justify-center max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,229,255,0.15)] bg-gradient-to-b from-neutral-900 to-black border border-white/5">
        
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm">
            <Loader2 size={40} className="animate-spin text-[#00E5FF] mb-4" />
            <span className="text-[#00E5FF] font-mono text-sm uppercase tracking-widest animate-pulse">Chargement Modèle Spatial...</span>
          </div>
        )}

        <model-viewer
          src={product.model_3d_url || '/assets/3d/placeholder.glb'}
          ios-src={product.model_3d_url ? product.model_3d_url.replace('.glb', '.usdz') : '/assets/3d/placeholder.usdz'}
          ar
          ar-modes="webxr scene-viewer quick-look"
          camera-controls
          auto-rotate
          shadow-intensity="1.5"
          exposure="1.2"
          className="w-full h-full"
          onLoad={() => setLoading(false)}
        >
          {/* Bouton AR Natif (Apparaît uniquement sur mobile compatible) */}
          <button 
            slot="ar-button" 
            className="absolute bottom-6 left-1/2 -translate-x-1/2 px-8 py-4 bg-gradient-to-r from-[#00E5FF] to-[#0091FF] text-slate-950 font-black uppercase tracking-widest rounded-2xl shadow-[0_0_25px_rgba(0,229,255,0.4)] flex items-center gap-3 transition-transform active:scale-95"
            onClick={() => {
              triggerHapticClick();
              setIsArActive(true);
              toast.info("Demande d'accès à la caméra pour l'immersion AR...");
            }}
          >
            <Camera size={20} />
            Lancer en Réalité Augmentée
          </button>
        </model-viewer>
      </div>

      {/* Footer Interface */}
      <div className="absolute bottom-0 w-full p-6 bg-gradient-to-t from-black via-black/90 to-transparent z-[201] flex flex-col items-center gap-6 max-w-lg">
        
        {/* Sélecteur de Taille Holographique */}
        <div className="w-full">
          <p className="text-center text-xs text-slate-400 font-bold uppercase tracking-widest mb-3">Ajustement Morphologique</p>
          <div className="flex justify-center gap-3">
            {sizes.map((size) => (
              <button
                key={size}
                onClick={() => {
                  triggerHapticClick();
                  setSelectedSize(size);
                }}
                className={`w-12 h-12 rounded-xl flex items-center justify-center font-mono font-black text-sm transition-all border ${
                  selectedSize === size 
                    ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.4)] scale-110' 
                    : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30 hover:bg-white/10'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Bouton Panier Direct */}
        <button
          onClick={handleAddToCart}
          className="w-full py-4 bg-white text-black font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-200 transition-colors shadow-2xl"
        >
          <ShoppingCart size={20} />
          Ajouter au panier ({selectedSize}) — {product.price_fcfa?.toLocaleString() || '45 000'} F
        </button>

      </div>
    </div>
    </>
  );
}
