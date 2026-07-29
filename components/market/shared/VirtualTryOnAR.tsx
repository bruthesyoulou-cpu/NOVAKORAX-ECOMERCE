'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Camera, Sparkles, X, ShieldCheck, RefreshCw } from 'lucide-react';

type VirtualTryOnARProps = {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  isDarkMode: boolean;
};

export default function VirtualTryOnAR({ isOpen, onClose, productName, isDarkMode }: VirtualTryOnARProps) {
  const [isScanning, setIsScanning] = useState<boolean>(true);
  const [snapshotTaken, setSnapshotTaken] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCapture = () => {
    setSnapshotTaken(true);
    toast.success("📸 Aperçu AR capturé et synchronisé avec succès !");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn">
      <div className={`w-full max-w-lg p-6 rounded-3xl border shadow-2xl relative space-y-6 ${
        isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
      }`}>
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white transition-all cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="flex items-center space-x-3 border-b border-white/10 pb-4">
          <div className="p-3 rounded-2xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Camera size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Essayage Virtuel AR</h3>
            <p className="text-xs text-slate-400">Modèle 3D : {productName}</p>
          </div>
        </div>

        {/* Caméra Simulée AR */}
        <div className="relative w-full aspect-[4/3] rounded-2xl bg-black/60 border border-white/10 overflow-hidden flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(#00E5FF_1px,transparent_1px)] [background-size:20px_20px] opacity-20 animate-pulse" />
          
          {snapshotTaken ? (
            <div className="text-center space-y-2 z-10">
              <Sparkles size={40} className="mx-auto text-[#00E5FF] animate-bounce" />
              <p className="text-sm font-bold text-white">Rendu AR appliqué avec succès !</p>
              <button 
                onClick={() => setSnapshotTaken(false)}
                className="text-xs text-cyan-400 underline cursor-pointer"
              >
                Relancer la caméra
              </button>
            </div>
          ) : (
            <div className="text-center space-y-3 z-10 p-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40 flex items-center justify-center animate-pulse">
                <Camera size={32} />
              </div>
              <p className="text-xs font-mono text-cyan-300">Calibrage de la caméra en cours...</p>
              <p className="text-[10px] text-slate-400 max-w-xs mx-auto">Positionnez-vous face à votre écran pour superposer le vêtement Novakorax.</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            onClick={() => { setIsScanning(!isScanning); toast.info("Calibration AR mise à jour."); }}
            className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/10"
          >
            <RefreshCw size={14} /> Calibrer
          </button>
          
          <button
            onClick={handleCapture}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_15px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles size={14} /> Capturer le Look
          </button>
        </div>
      </div>
    </div>
  );
}