'use client';

import React, { useState, useEffect } from 'react';

type DecryptedTextProps = {
  text: string;
  speed?: number; // vitesse en ms par char
  className?: string;
  disabled?: boolean;
};

const GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ#@$%&*<>[]{}';

export default function DecryptedText({
  text,
  speed = 40,
  className = '',
  disabled = false
}: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    if (disabled) {
      setDisplayText(text);
      return;
    }

    let iterations = 0;
    const interval = setInterval(() => {
      setDisplayText((prev) =>
        text
          .split('')
          .map((char, index) => {
            if (char === ' ') return ' ';
            if (index < iterations) {
              return text[index];
            }
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('')
      );

      if (iterations >= text.length) {
        clearInterval(interval);
      }

      iterations += 1 / 2; // ralentir légèrement le décryptage pour effet visuel accru
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, disabled]);

  return <span className={className}>{displayText}</span>;
}
