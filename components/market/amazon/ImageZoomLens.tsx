'use client';

import React, { useState, useRef } from 'react';
import { Search } from 'lucide-react';

type ImageZoomLensProps = {
  imageUrl: string;
  alt: string;
};

export default function ImageZoomLens({ imageUrl, alt }: ImageZoomLensProps) {
  const [showLens, setShowLens] = useState(false);
  const [lensPosition, setLensPosition] = useState({ x: 0, y: 0 });
  const [bgPosition, setBgPosition] = useState('0% 0%');
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    
    // Coordonnées de la souris relatives au conteneur
    let x = e.clientX - left;
    let y = e.clientY - top;
    
    // Bornage des limites
    if (x < 0) x = 0;
    if (y < 0) y = 0;
    if (x > width) x = width;
    if (y > height) y = height;

    const lensWidth = 100;
    const lensHeight = 100;

    let lensX = x - lensWidth / 2;
    let lensY = y - lensHeight / 2;

    if (lensX < 0) lensX = 0;
    if (lensY < 0) lensY = 0;
    if (lensX > width - lensWidth) lensX = width - lensWidth;
    if (lensY > height - lensHeight) lensY = height - lensHeight;

    setLensPosition({ x: lensX, y: lensY });

    // Calcul du pourcentage de décalage du background zoomé
    const bgX = (x / width) * 100;
    const bgY = (y / height) * 100;
    setBgPosition(`${bgX}% ${bgY}%`);
  };

  const handleMouseEnter = () => {
    setShowLens(true);
  };

  const handleMouseLeave = () => {
    setShowLens(false);
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-80 rounded-2xl overflow-hidden bg-black border border-white/10 group cursor-crosshair select-none"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <img 
        src={imageUrl} 
        alt={alt} 
        className="w-full h-full object-cover select-none pointer-events-none" 
      />
      
      {/* Indicateur visuel */}
      <div className="absolute bottom-3 left-3 px-2 py-1 rounded-lg bg-black/60 border border-white/10 text-[9px] font-mono text-cyan-400 flex items-center gap-1 opacity-85 group-hover:opacity-0 transition-opacity">
        <Search size={10} /> Survoler pour zoomer textile HD (2.5x)
      </div>

      {/* Cadre de la loupe virtuelle */}
      {showLens && (
        <>
          <div 
            className="absolute border border-cyan-400 bg-cyan-400/10 pointer-events-none rounded-xl shadow-[0_0_15px_rgba(0,229,255,0.4)]"
            style={{
              left: `${lensPosition.x}px`,
              top: `${lensPosition.y}px`,
              width: '100px',
              height: '100px',
            }}
          />
          {/* Rendu du Zoom en surimpression */}
          <div 
            className="absolute top-4 right-4 z-20 w-36 h-36 border-2 border-cyan-400 rounded-2xl overflow-hidden shadow-2xl pointer-events-none bg-black"
            style={{
              backgroundImage: `url(${imageUrl})`,
              backgroundSize: '250%',
              backgroundPosition: bgPosition,
              backgroundRepeat: 'no-repeat'
            }}
          />
        </>
      )}
    </div>
  );
}
