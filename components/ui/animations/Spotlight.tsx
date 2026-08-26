'use client';

import React, { useState, MouseEvent } from 'react';

type SpotlightProps = {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  glowSize?: number;
};

export default function Spotlight({
  children,
  className = '',
  glowColor = 'rgba(0, 229, 255, 0.15)',
  glowSize = 350
}: SpotlightProps) {
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isFocused, setIsFocused] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsFocused(true)}
      onMouseLeave={() => setIsFocused(false)}
      className={`relative overflow-hidden ${className}`}
    >
      {isFocused && (
        <div
          className="pointer-events-none absolute transition-opacity duration-300"
          style={{
            width: `${glowSize}px`,
            height: `${glowSize}px`,
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
            transform: 'translate(-50%, -50%)',
            left: `${coords.x}px`,
            top: `${coords.y}px`,
            mixBlendMode: 'screen',
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
