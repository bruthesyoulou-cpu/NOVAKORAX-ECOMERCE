'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';

type AccentColorContextType = {
  accentColor: string;
  previewAccentColor: string;
  setAccentColor: (color: string) => void;
  savePreferences: () => Promise<void>;
  isSaving: boolean;
};

const AccentColorContext = createContext<AccentColorContextType | undefined>(undefined);

// Helper de contraste pour obtenir la couleur de texte idéale (noir ou blanc)
function getContrastText(hexcolor: string): string {
  const hex = hexcolor.replace('#', '');
  if (hex.length !== 6) return '#ffffff';
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? '#000000' : '#ffffff';
}

// Convertisseur Hex vers RGBA pour les liserés et halos néo-futuristes
function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function AccentColorProvider({ children }: { children: React.ReactNode }) {
  const [accentColor, setAccentColorState] = useState('#D4AF37'); // Or Solaire par défaut
  const [previewAccentColor, setPreviewAccentColor] = useState('#D4AF37');
  const [isSaving, setIsSaving] = useState(false);

  // Charger la couleur sauvegardée au démarrage (sans flash)
  useEffect(() => {
    const savedColor = localStorage.getItem('nkx_user_accent_color');
    if (savedColor) {
      setAccentColorState(savedColor);
      setPreviewAccentColor(savedColor);
      applyCssVariables(savedColor);
    } else {
      applyCssVariables('#D4AF37');
    }
  }, []);

  const applyCssVariables = (color: string) => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    const glow = hexToRgba(color, 0.4);
    const border = hexToRgba(color, 0.3);
    const text = getContrastText(color);

    root.style.setProperty('--accent-primary', color);
    root.style.setProperty('--accent-glow', glow);
    root.style.setProperty('--accent-border', border);
    root.style.setProperty('--accent-text', text);
    root.style.setProperty('--accent-gradient', `linear-gradient(135deg, ${color}, #00F0FF)`);
    root.style.setProperty('--app-accent', color); // Rétrocompatibilité
  };

  const setAccentColor = (color: string) => {
    setPreviewAccentColor(color);
    applyCssVariables(color);
  };

  const savePreferences = async () => {
    setIsSaving(true);
    try {
      // 1. Sauvegarde locale
      localStorage.setItem('nkx_user_accent_color', previewAccentColor);
      setAccentColorState(previewAccentColor);

      // 2. Synchronisation Supabase en arrière-plan
      if (navigator.onLine) {
        await fetch('/api/device-preferences', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accent_color: previewAccentColor,
            system_theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light'
          })
        });
      }

      // 3. Événement global
      window.dispatchEvent(new CustomEvent('nkx-accent-updated', {
        detail: { accentColor: previewAccentColor }
      }));

      toast.success("✨ Préférences de style sauvegardées en base de données !");
    } catch (error) {
      console.error("Échec de synchronisation de l'accentuation :", error);
      toast.error("⚠️ Sauvegarde locale réussie, mais échec de synchronisation Cloud.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AccentColorContext.Provider
      value={{
        accentColor,
        previewAccentColor,
        setAccentColor,
        savePreferences,
        isSaving
      }}
    >
      {children}
    </AccentColorContext.Provider>
  );
}

export function useAccentColor() {
  const context = useContext(AccentColorContext);
  if (!context) {
    throw new Error('useAccentColor doit être utilisé à l\'intérieur d\'un AccentColorProvider');
  }
  return context;
}
