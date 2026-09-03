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

// ✅ Table de conversion officielle Nom ➔ HEX + RGBA calibrés
export const ACCENT_MAP: Record<string, { hex: string; glow: string; border: string }> = {
  cyan:    { hex: '#00F0FF', glow: 'rgba(0,240,255,0.25)',   border: 'rgba(0,240,255,0.4)' },
  orange:  { hex: '#FF7900', glow: 'rgba(255,121,0,0.25)',   border: 'rgba(255,121,0,0.4)' },
  violet:  { hex: '#9D00FF', glow: 'rgba(157,0,255,0.25)',   border: 'rgba(157,0,255,0.4)' },
  purple:  { hex: '#9D00FF', glow: 'rgba(157,0,255,0.25)',   border: 'rgba(157,0,255,0.4)' },
  emerald: { hex: '#10B981', glow: 'rgba(16,185,129,0.25)',  border: 'rgba(16,185,129,0.4)' },
  gold:    { hex: '#D4AF37', glow: 'rgba(212,175,55,0.25)',  border: 'rgba(212,175,55,0.4)' },
  ruby:    { hex: '#EF4444', glow: 'rgba(239,68,68,0.25)',   border: 'rgba(239,68,68,0.4)' },
  amber:   { hex: '#F59E0B', glow: 'rgba(245,158,11,0.25)',  border: 'rgba(245,158,11,0.4)' },
  slate:   { hex: '#E2E8F0', glow: 'rgba(226,232,240,0.25)', border: 'rgba(226,232,240,0.4)' }
};

// Résolution d'un nom ou d'un HEX brut vers l'objet { hex, glow, border }
export function resolveAccent(key: string, theme: ThemeMode = 'dark'): { hex: string; glow: string; border: string } {
  if (key.startsWith('#')) {
    const r = parseInt(key.slice(1, 3), 16);
    const g = parseInt(key.slice(3, 5), 16);
    const b = parseInt(key.slice(5, 7), 16);
    return { hex: key, glow: `rgba(${r},${g},${b},0.25)`, border: `rgba(${r},${g},${b},0.4)` };
  }
  if (ACCENT_MAP[key]) return ACCENT_MAP[key];
  const namedHex = ACCENT_HEX_MAP[key as AccentName]?.[theme];
  if (namedHex) return resolveAccent(namedHex, theme);
  return ACCENT_MAP['cyan'];
}

interface GlobalAppContextType {
  theme: ThemeMode;
  accent: AccentName;
  language: AppLanguage;
  accentHex: string;
  animatedTextileEnabled: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  setAccentColor: (accent: AccentName | string) => void;
  setLanguage: (lang: AppLanguage) => void;
  setAnimatedTextile: (val: boolean) => void;
}

const GlobalAppContext = createContext<GlobalAppContextType | undefined>(undefined);

export function GlobalAppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [accent, setAccentState] = useState<AccentName>('cyan');
  const [language, setLanguageState] = useState<AppLanguage>('fr');
  const [animatedTextileEnabled, setAnimatedTextileState] = useState<boolean>(true);
  const [mounted, setMounted] = useState(false);

  // ─── Injection DOM immédiate avec ACCENT_MAP officiel ──────────────
  const applyAccentToDOM = (key: string, t: ThemeMode = 'dark') => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const resolved = resolveAccent(key, t);

    root.style.setProperty('--accent-primary', resolved.hex);
    root.style.setProperty('--accent-glow',    resolved.glow);
    root.style.setProperty('--accent-border',  resolved.border);
    root.style.setProperty('--app-accent',     resolved.hex);

    root.classList.remove('dark', 'light');
    root.classList.add(t);
  };

  // ─── Chargement initial sans flash ─────────────────────────────────
  useEffect(() => {
    setMounted(true);
    if (typeof window === 'undefined') return;

    const savedTheme  = (localStorage.getItem('novakorax_theme')  as ThemeMode)  || 'dark';
    const savedAccent = localStorage.getItem('nkx_accent_color')
      || localStorage.getItem('nkx_user_accent_color')
      || localStorage.getItem('novakorax_accent')
      || 'cyan';
    
    // Détection auto-langue et récupération
    let savedLang = (localStorage.getItem('nkx_language') || localStorage.getItem('novakorax_user_lang')) as AppLanguage;
    if (!savedLang) {
      const browserLang = navigator.language.slice(0, 2).toLowerCase();
      // On valide si c'est une langue supportée, sinon 'fr' par défaut
      if (['fr', 'en', 'es', 'wo', 'ln', 'ar', 'sw', 'lar'].includes(browserLang)) {
        savedLang = browserLang as AppLanguage;
      } else {
        savedLang = 'fr';
      }
      localStorage.setItem('nkx_language', savedLang);
      localStorage.setItem('novakorax_user_lang', savedLang);
    }
    
    // Mémorisation Triple Couche : Set Cookie nkx_lang
    document.cookie = `nkx_lang=${savedLang}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = savedLang;

    const savedTextile = localStorage.getItem('nkx_animated_textile') !== 'false';

    setThemeState(savedTheme);
    setAccentState(savedAccent as AccentName);
    setLanguageState(savedLang);
    setAnimatedTextileState(savedTextile);

    applyAccentToDOM(savedAccent, savedTheme);
  }, []);

  // ─── Écouteur Supabase Realtime sur public.system_config ───────────
  useEffect(() => {
    const channel = supabase
      .channel('nkx:system_config')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'system_config' },
        (payload) => {
          try {
            const row = payload.new as { config_key: string; config_value: any };
            if (!row?.config_key) return;

            if (row.config_key === 'theme_accent_color') {
              const val = typeof row.config_value === 'string'
                ? row.config_value.replace(/^"|"$/g, '')
                : String(row.config_value ?? 'cyan');
              applyAccentToDOM(val, theme);
              setAccentState(val as AccentName);
              if (typeof window !== 'undefined') {
                localStorage.setItem('nkx_accent_color', val);
                localStorage.setItem('nkx_user_accent_color', val);
                localStorage.setItem('novakorax_accent', val);
              }
            }

            if (row.config_key === 'animated_textile_bg') {
              const enabled = row.config_value === true || row.config_value === 'true';
              setAnimatedTextileState(enabled);
              if (typeof window !== 'undefined') {
                localStorage.setItem('nkx_animated_textile', String(enabled));
              }
            }
          } catch (_) {}
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [theme]);

  // ─── Actions publiques ──────────────────────────────────────────────
  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setThemeState(next);
    applyAccentToDOM(accent, next);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_theme', next);
      localStorage.setItem('novakorax_theme', next);
      window.dispatchEvent(new CustomEvent('novakorax_theme_changed', { detail: next }));
    }
    syncPrefs({ theme: next });
    toast.info(`🌓 Mode ${next === 'dark' ? 'Sombre Luxe' : 'Clair Contrasté'} activé`);
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    applyAccentToDOM(accent, mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_theme', mode);
      localStorage.setItem('novakorax_theme', mode);
      window.dispatchEvent(new CustomEvent('novakorax_theme_changed', { detail: mode }));
    }
    syncPrefs({ theme: mode });
  };

  const setAccentColor = (newAccent: AccentName | string) => {
    setAccentState(newAccent as AccentName);
    applyAccentToDOM(newAccent, theme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_accent_color', newAccent);
      localStorage.setItem('nkx_user_accent_color', newAccent);
      localStorage.setItem('novakorax_accent', newAccent);
      window.dispatchEvent(new CustomEvent('novakorax_accent_changed', { detail: newAccent }));
    }
    syncPrefs({ accent: newAccent });
  };

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_language', lang);
      localStorage.setItem('novakorax_user_lang', lang);
      document.cookie = `nkx_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = lang;
      window.dispatchEvent(new CustomEvent('novakorax_language_changed', { detail: lang }));
    }
    syncPrefs({ language: lang });
    toast.success(`🌐 Langue d'interface : ${lang.toUpperCase()}`);
  };

  const setAnimatedTextile = (val: boolean) => {
    setAnimatedTextileState(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nkx_animated_textile', String(val));
      window.dispatchEvent(new CustomEvent('nkx_textile_changed', { detail: val }));
    }
  };

  const syncPrefs = async (updates: Partial<{ theme: string; accent: string; language: string }>) => {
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

  const currentHex = resolveAccent(accent, theme).hex;

  return (
    <GlobalAppContext.Provider value={{
      theme, accent, language, accentHex: currentHex,
      animatedTextileEnabled,
      toggleTheme, setTheme, setAccentColor, setLanguage, setAnimatedTextile
    }}>
      {children}
    </GlobalAppContext.Provider>
  );
}

const DICTIONARY = {
  nav_market: { fr: "Market", en: "Market", wo: "Marse", ln: "Zando", lar: "Zando", sw: "Soko" },
  nav_profile: { fr: "Mon Profil", en: "My Profile", wo: "Suma Profil", ln: "Profil na ngai", lar: "Profil ya me", sw: "Wasifu Wangu" },
  nav_login: { fr: "Connexion", en: "Sign In", wo: "Dugg", ln: "Kokota", lar: "Kota", sw: "Ingia" },
  nav_logout: { fr: "Déconnexion", en: "Sign Out", wo: "Genn", ln: "Kobima", lar: "Bima", sw: "Toka" },
  btn_save: { fr: "Enregistrer", en: "Save", wo: "Denck", ln: "Kobomba", lar: "Bomba", sw: "Hifadhi" }
};

export function useTranslation() {
  const { language, setLanguage } = useGlobalApp();
  const t = (key: keyof typeof DICTIONARY) => {
    return DICTIONARY[key]?.[language as keyof typeof DICTIONARY[typeof key]] || DICTIONARY[key]?.fr || key;
  };
  return { t, language, setLanguage };
}

export function useGlobalApp() {
  const context = useContext(GlobalAppContext);
  if (!context) throw new Error('useGlobalApp doit être utilisé au sein de GlobalAppProvider');
  return context;
}
