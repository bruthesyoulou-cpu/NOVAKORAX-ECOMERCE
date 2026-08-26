'use client';

import React, { useState, useRef, MouseEvent } from 'react';

type TiltCardProps = {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number; // max rotation degrees
};

export default function TiltCard({
  children,
  className = '',
  maxTilt = 15
}: TiltCardProps) {
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position inside element
    const y = e.clientY - rect.top;  // y position inside element

    const w = rect.width;
    const h = rect.height;

    // Calculer les pourcentages de décalage (-0.5 à +0.5)
    const tiltX = (y / h - 0.5) * -maxTilt;
    const tiltY = (x / w - 0.5) * maxTilt;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'transform 0.1s ease',
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s ease',
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
