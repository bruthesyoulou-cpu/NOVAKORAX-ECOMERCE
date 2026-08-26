'use client';

import React from 'react';

type ShinyTextProps = {
  text: string;
  disabled?: boolean;
  speed?: number; // en secondes
  className?: string;
};

export default function ShinyText({
  text,
  disabled = false,
  speed = 5,
  className = ''
}: ShinyTextProps) {
  const animationStyle = disabled
    ? {}
    : {
        animation: `shiny-sweep ${speed}s linear infinite`,
        backgroundImage: 'linear-gradient(120deg, rgba(255,255,255,0) 25%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 75%)',
        backgroundSize: '200% auto',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      };

  return (
    <span style={animationStyle} className={`inline-block ${className}`}>
      {text}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shiny-sweep {
          0% {
            background-position: 200% center;
          }
          100% {
            background-position: -200% center;
          }
        }
      `}} />
    </span>
  );
}
