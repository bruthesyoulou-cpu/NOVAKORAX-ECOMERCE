'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Rotate3d, 
  Smartphone, 
  Sparkles, 
  Radio, 
  Eye, 
  ZoomIn, 
  ZoomOut, 
  Layers, 
  X, 
  RefreshCw,
  Compass
} from 'lucide-react';
import { triggerHaptic, playAppSound } from '@/lib/hardware/deviceBridge';

interface Gyroscopic3DViewerProps {
  productName: string;
  imageUrl: string;
  nfcTagUid?: string;
  isCollector?: boolean;
  onClose?: () => void;
}

export default function Gyroscopic3DViewer({
  productName,
  imageUrl,
  nfcTagUid = "04:8A:2F:3C:90:12:80",
  isCollector = true,
  onClose,
}: Gyroscopic3DViewerProps) {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [gyroActive, setGyroActive] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [showNfcBeacon, setShowNfcBeacon] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Activation & Écoute du Gyroscope (Device Orientation API)
  const enableGyroscope = async () => {
    triggerHaptic('light');
    playAppSound('click', 0.2);

    if (typeof window === 'undefined') return;

    if (typeof (DeviceOrientationEvent as any)?.requestPermission === 'function') {
      try {
        const response = await (DeviceOrientationEvent as any).requestPermission();
        if (response === 'granted') {
          window.addEventListener('deviceorientation', handleDeviceOrientation);
          setGyroActive(true);
          triggerHaptic('success');
        }
      } catch (_) {}
    } else if ('ondeviceorientation' in window) {
      window.addEventListener('deviceorientation', handleDeviceOrientation);
      setGyroActive(true);
      triggerHaptic('success');
    }
  };

  const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
    if (e.gamma !== null && e.beta !== null) {
      // Gamma : Inclinaison gauche/droite (-90 à 90)
      // Beta : Inclinaison avant/arrière (-180 à 180)
      const rotY = Math.max(-45, Math.min(45, e.gamma * 1.2));
      const rotX = Math.max(-30, Math.min(30, (e.beta - 45) * 0.8));
      setRotation({ x: -rotX, y: rotY });
    }
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('deviceorientation', handleDeviceOrientation);
      }
    };
  }, []);

  // 2. Interaction Tactile / Souris 3D
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = (e.clientX - dragStart.x) * 0.5;
    const deltaY = (e.clientY - dragStart.y) * 0.5;
    setRotation(prev => ({
      x: Math.max(-60, Math.min(60, prev.x - deltaY * 0.3)),
      y: (prev.y + deltaX * 0.5) % 360,
    }));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = (e.touches[0].clientX - dragStart.x) * 0.6;
    const deltaY = (e.touches[0].clientY - dragStart.y) * 0.6;
    setRotation(prev => ({
      x: Math.max(-60, Math.min(60, prev.x - deltaY * 0.4)),
      y: (prev.y + deltaX * 0.6) % 360,
    }));
    setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };

  const resetView = () => {
    triggerHaptic('light');
    setRotation({ x: 0, y: 0 });
    setZoom(1);
  };

  return (
    <div className="w-full rounded-3xl bg-[#060A14] border border-[#00E5FF]/40 text-white p-6 relative overflow-hidden shadow-2xl space-y-5 animate-fadeIn select-none">
      
      {/* Liseré or discret */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-purple-500 opacity-80" />

      {/* En-tête du Visualiseur */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30 shadow-[0_0_15px_rgba(0,229,255,0.3)]">
            <Rotate3d size={22} className="animate-spin" style={{ animationDuration: '10s' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-black uppercase tracking-wider">{productName}</h3>
              {isCollector && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30">
                  Édition Collector
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-mono">Vue 3D Gyroscopique & Balise NFC NTAG213</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Espace 3D Interactif */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        className="w-full h-80 sm:h-96 rounded-2xl bg-black/60 border border-white/10 relative overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing perspective-[1000px]"
      >
        {/* Grille Holographique de fond */}
        <div className="absolute inset-0 bg-[radial-gradient(#00E5FF_1px,transparent_1px)] [background-size:24px_24px] opacity-15" />

        {/* Halo Lumineux dynamique */}
        <div 
          className="absolute w-64 h-64 rounded-full blur-3xl opacity-30 pointer-events-none transition-all duration-300"
          style={{
            background: 'radial-gradient(circle, #00E5FF 0%, #FF7A00 100%)',
            transform: `translate(${rotation.y * 2}px, ${rotation.x * 2}px)`,
          }}
        />

        {/* Modèle 3D Simulé avec Transformation CSS 3D */}
        <div
          className="relative transition-transform duration-75 ease-out"
          style={{
            transform: `scale(${zoom}) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <div className={`relative w-48 sm:w-60 h-60 sm:h-72 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] border transition-all ${
            wireframeMode 
              ? 'border-[#00E5FF] bg-black/80 filter invert' 
              : 'border-white/20 bg-gradient-to-b from-white/10 to-black/80'
          }`}>
            <img 
              src={imageUrl} 
              alt={productName} 
              className="w-full h-full object-cover pointer-events-none" 
            />

            {/* Balise NFC Physique incrustée */}
            {showNfcBeacon && (
              <div className="absolute bottom-4 right-4 p-2 rounded-xl bg-black/80 border border-emerald-400 text-emerald-400 flex items-center gap-1.5 shadow-[0_0_20px_rgba(16,185,129,0.5)] animate-pulse">
                <Radio size={14} />
                <span className="text-[9px] font-mono font-bold">NFC: {nfcTagUid.slice(0, 8)}...</span>
              </div>
            )}
          </div>
        </div>

        {/* Indicateur de Rotation live */}
        <div className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-black/60 border border-white/10 text-[10px] font-mono text-cyan-300 backdrop-blur-md">
          Angle : X: {Math.round(rotation.x)}° • Y: {Math.round(rotation.y)}°
        </div>
      </div>

      {/* Barre d'outils et Commandes Gyroscopiques */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            onClick={enableGyroscope}
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              gyroActive 
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Compass size={14} className={gyroActive ? 'animate-spin' : ''} />
            <span>{gyroActive ? 'Gyroscope Actif 📱' : 'Activer Gyroscope'}</span>
          </button>

          <button
            onClick={() => setWireframeMode(!wireframeMode)}
            className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              wireframeMode ? 'bg-[#00E5FF]/20 border-[#00E5FF]/40 text-[#00E5FF]' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Afficher Wireframe"
          >
            <Layers size={16} />
          </button>

          <button
            onClick={() => setShowNfcBeacon(!showNfcBeacon)}
            className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              showNfcBeacon ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Afficher balise NFC"
          >
            <Radio size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(prev => Math.min(1.8, prev + 0.15))}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
            title="Zoom Avant"
          >
            <ZoomIn size={16} />
          </button>
          <button
            onClick={() => setZoom(prev => Math.max(0.6, prev - 0.15))}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
            title="Zoom Arrière"
          >
            <ZoomOut size={16} />
          </button>
          <button
            onClick={resetView}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
            title="Réinitialiser la vue"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
