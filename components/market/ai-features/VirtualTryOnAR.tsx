'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Glasses, Sparkles, Camera, RefreshCw, CheckCircle2 } from 'lucide-react';

type VirtualTryOnARProps = {
  isDarkMode: boolean;
};

export default function VirtualTryOnAR({ isDarkMode }: VirtualTryOnARProps) {
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(false);

  const startScan = () => {
    setIsScanning(true);
    toast.info("📷 Initialisation du capteur AR Novakorax...");
    setTimeout(() => {
      setIsScanning(false);
      setIsActive(true);
      toast.success("✨ Cabine AR activée avec succès !");
    }, 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn py-2">
      
      {/* En-tête AR/VR */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl space-y-4 shadow-xl ${
        isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30' : 'bg-white border-[#FF7A00]/30'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Glasses size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">Cabine d'Essai Virtuel AR / VR</h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Sparkles size={13} className="text-purple-400" /> Technologie de projection 3D & IA Master
            </p>
          </div>
        </div>

        {/* Zone interactive de la caméra ou de l'avatar */}
        <div className="p-8 text-center rounded-3xl bg-black/60 border border-white/10 space-y-4 relative overflow-hidden">
          
          {isActive ? (
            <div className="space-y-4 py-6 animate-fadeIn">
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <CheckCircle2 size={36} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-white">Flux AR Actif - Mode Simulation 3D</h4>
                <p className="text-xs text-slate-400">Pointez votre appareil ou sélectionnez un vêtement pour l'ajuster en direct.</p>
              </div>
              <button
                onClick={() => setIsActive(false)}
                className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase cursor-pointer transition-all"
              >
                Désactiver la caméra
              </button>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Camera size={32} className={isScanning ? 'animate-spin' : ''} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-white">Essayez vos articles en temps réel</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Visualisez le rendu des vêtements, ajustez les textures et testez les accessoires directement sur votre avatar numérique.
                </p>
              </div>

              <button
                onClick={startScan}
                disabled={isScanning}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 cursor-pointer transition-all inline-flex items-center gap-2"
              >
                {isScanning ? <RefreshCw size={16} className="animate-spin" /> : <Glasses size={16} />}
                {isScanning ? "Calibrage AR en cours..." : "Activer l'essai virtuel"}
              </button>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}