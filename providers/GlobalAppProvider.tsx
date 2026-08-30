'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/utils/supabaseClient';

export type ThemeMode = 'dark' | 'light';
export type AccentName = 'cyan' | 'gold' | 'purple' | 'emerald' | 'ruby' | 'slate' | 'amber';
export type AppLanguage = 'fr' | 'en' | 'es' | 'wo' | 'ln' | 'ar';

export const ACCENT_HEX_MAP: Record<AccentName, { dark: string; light: string }> = {
  cyan: { dark: '#00F0FF', light: '#0284C7' },
  gold: { dark: '#D4AF37', light: '#B8860B' },
  purple: { dark: '#9D00FF', light: '#6D28D9' },
  emerald: { dark: '#10B981', light: '#047857' },
  ruby: { dark: '#EF4444', light: '#B91C1C' },
  slate: { dark: '#E2E8F0', light: '#1E293B' },
  amber: { dark: '#F59E0B', light: '#B45309' }
};

interface GlobalAppContextType {
  theme: ThemeMode;
  accent: AccentName;
  language: AppLanguage;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  setAccentColor: (accent: AccentName | string) => void;
  setLanguage: (lang: AppLanguage) => void;
  accentHex: string;
}

const GlobalAppContext = createContext<GlobalAppContextType | undefined>(undefined);

export function GlobalAppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [accent, setAccentState] = useState<AccentName>('cyan');
  const [language, setLanguageState] = useState<AppLanguage>('fr');
  const [mounted, setMounted] = useState(false);

  // Charger les préférences enregistrées au démarrage
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const savedTheme = (localStorage.getItem('novakorax_theme') as ThemeMode) || 'dark';
      const savedAccent = (localStorage.getItem('nkx_accent_color') || localStorage.getItem('nkx_user_accent_color') || localStorage.getItem('novakorax_accent') || 'cyan') as AccentName;
      const savedLang = (localStorage.getItem('novakorax_user_lang') as AppLanguage) || 'fr';

      setThemeState(savedTheme);
      setAccentState(savedAccent);
      setLanguageState(savedLang);

      applyThemeToDOM(savedTheme, savedAccent);
    }
  }, []);

  const applyThemeToDOM = (t: ThemeMode, a: string) => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    // 1. Basculer les classes .dark et .light
    root.classList.remove('dark', 'light');
    root.classList.add(t);

    // 2. Injecter la couleur d'accent calibrée (Hex direct ou Mapping)
    const hex = a.startsWith('#')
      ? a
      : (ACCENT_HEX_MAP[a as AccentName]?.[t] || (t === 'dark' ? '#00F0FF' : '#0284C7'));

    root.style.setProperty('--accent-primary', hex);
    root.style.setProperty('--accent-glow', `${hex}55`);
    root.style.setProperty('--accent-border', `${hex}66`);
    root.style.setProperty('--app-accent', hex);
  };

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setThemeState(nextTheme);
    applyThemeToDOM(nextTheme, accent);

    if (typeof window !== 'undefined') {
      localStorage.setItem('novakorax_theme', nextTheme);
      window.dispatchEvent(new CustomEvent('novakorax_theme_changed', { detail: nextTheme }));
    }

    syncUserPreferences({ theme: nextTheme });
    toast.info(`🌓 Mode ${nextTheme === 'dark' ? 'Sombre Luxe' : 'Clair Contrasté'} activé`);
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    applyThemeToDOM(mode, accent);

    if (typeof window !== 'undefined') {
      localStorage.setItem('novakorax_theme', mode);
      window.dispatchEvent(new CustomEvent('novakorax_theme_changed', { detail: mode }));
    }

    syncUserPreferences({ theme: mode });
  };

  const setAccentColor = (newAccent: AccentName | string) => {
    setAccentState(newAccent as AccentName);
    applyThemeToDOM(theme, newAccent);

    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_accent_color', newAccent);
      localStorage.setItem('nkx_user_accent_color', newAccent);
      localStorage.setItem('novakorax_accent', newAccent);
      window.dispatchEvent(new CustomEvent('novakorax_accent_changed', { detail: newAccent }));
    }

    syncUserPreferences({ accent: newAccent });
    toast.success(`🎨 Couleur d'accentuation appliquée : ${newAccent.toUpperCase()}`);
  };

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);

    if (typeof window !== 'undefined') {
      localStorage.setItem('novakorax_user_lang', lang);
      window.dispatchEvent(new CustomEvent('novakorax_language_changed', { detail: lang }));
    }

    syncUserPreferences({ language: lang });
    toast.success(`🌐 Langue d'interface : ${lang.toUpperCase()}`);
  };

  // Synchronisation distante Supabase user_device_preferences
  const syncUserPreferences = async (updates: Partial<{ theme: string; accent: string; language: string }>) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (user?.id) {
        await supabase.from('user_device_preferences').upsert({
          user_id: user.id,
          theme_mode: updates.theme || theme,
          accent_color: updates.accent || accent,
          language_code: updates.language || language,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });
      }
    } catch (_) {}
  };

  const currentHex = ACCENT_HEX_MAP[accent]?.[theme] || '#00E5FF';

  return (
    <GlobalAppContext.Provider
      value={{
        theme,
        accent,
        language,
        toggleTheme,
        setTheme,
        setAccentColor,
        setLanguage,
        accentHex: currentHex
      }}
    >
      {children}
    </GlobalAppContext.Provider>
  );
}

export function useGlobalApp() {
  const context = useContext(GlobalAppContext);
  if (!context) {
    throw new Error('useGlobalApp doit être utilisé au sein de GlobalAppProvider');
  }
  return context;
}
