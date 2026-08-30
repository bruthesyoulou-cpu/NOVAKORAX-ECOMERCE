'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTheme } from '@/components/theme/ThemeProvider';

type GlobalSettingsContextType = {
  language: string;
  setLanguage: (lang: string) => void;
  accentColor: string;
  setAccentColor: (color: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  toggleDarkMode: () => void;
  textSize: 'normal' | 'grand' | 'tres-grand';
  setTextSize: (size: 'normal' | 'grand' | 'tres-grand') => void;
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;
  voiceReader: boolean;
  setVoiceReader: (val: boolean) => void;
  profileVisibility: 'public' | 'amis' | 'prive';
  setProfileVisibility: (val: 'public' | 'amis' | 'prive') => void;
};

const GlobalAppSettingsContext = createContext<GlobalSettingsContextType | undefined>(undefined);

export function GlobalAppSettingsProvider({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme: systemToggleTheme, setTheme } = useTheme();
  const isDarkMode = theme === 'dark';
  const setIsDarkMode = (val: boolean) => setTheme(val ? 'dark' : 'light');
  const toggleDarkMode = systemToggleTheme;

  const [language, setLanguage] = useState('fr');
  const [accentColor, setAccentColor] = useState('#FF7A00');
  const [textSize, setTextSize] = useState<'normal' | 'grand' | 'tres-grand'>('normal');
  const [highContrast, setHighContrast] = useState(false);
  const [voiceReader, setVoiceReader] = useState(true);
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'amis' | 'prive'>('public');

  // Application dynamique des variables CSS globales sur la racine (document.documentElement)
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty('--accent-primary', accentColor);
      root.style.setProperty('--accent-glow', `${accentColor}55`);
      root.style.setProperty('--accent-border', `${accentColor}66`);
      root.style.setProperty('--app-accent', accentColor);
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('nkx_accent_color', accentColor);
        localStorage.setItem('nkx_user_accent_color', accentColor);
        localStorage.setItem('novakorax_accent', accentColor);
      }

      if (highContrast) {
        root.classList.add('high-contrast');
      } else {
        root.classList.remove('high-contrast');
      }
    }
  }, [accentColor, highContrast]);

  return (
    <GlobalAppSettingsContext.Provider
      value={{
        language,
        setLanguage,
        accentColor,
        setAccentColor,
        isDarkMode,
        setIsDarkMode,
        toggleDarkMode,
        textSize,
        setTextSize,
        highContrast,
        setHighContrast,
        voiceReader,
        setVoiceReader,
        profileVisibility,
        setProfileVisibility,
      }}
    >
      <div className={`transition-colors duration-300 ${textSize === 'grand' ? 'text-lg' : textSize === 'tres-grand' ? 'text-xl' : 'text-base'}`}>
        {children}
      </div>
    </GlobalAppSettingsContext.Provider>
  );
}

export function useGlobalSettings() {
  const context = useContext(GlobalAppSettingsContext);
  if (!context) {
    console.warn("useGlobalSettings utilisé hors de GlobalAppSettingsProvider. Fallback de sécurité activé.");
    return {
      language: 'fr',
      setLanguage: () => {},
      accentColor: '#0284C7',
      setAccentColor: () => {},
      isDarkMode: true,
      setIsDarkMode: () => {},
      toggleDarkMode: () => {},
      textSize: 'normal' as const,
      setTextSize: () => {},
      highContrast: false,
      setHighContrast: () => {},
      voiceReader: true,
      setVoiceReader: () => {},
      profileVisibility: 'public' as const,
      setProfileVisibility: () => {},
    };
  }
  return context;
}