'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Globe, Check, ChevronDown } from 'lucide-react';

export type LanguageItem = {
  code: string;
  name: string;
  nativeName: string;
  flagSvg: string;
};

export const LANGUAGES: LanguageItem[] = [
  {
    code: 'fr',
    name: 'Français',
    nativeName: 'Français (France)',
    flagSvg: 'https://flagcdn.com/w40/fr.png'
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English (US/UK)',
    flagSvg: 'https://flagcdn.com/w40/gb.png'
  },
  {
    code: 'es',
    name: 'Español',
    nativeName: 'Español (España)',
    flagSvg: 'https://flagcdn.com/w40/es.png'
  },
  {
    code: 'wo',
    name: 'Wolof',
    nativeName: 'Wolof (Sénégal)',
    flagSvg: 'https://flagcdn.com/w40/sn.png'
  },
  {
    code: 'ln',
    name: 'Lingala',
    nativeName: 'Lingála (Congo RDC/RC)',
    flagSvg: 'https://flagcdn.com/w40/cg.png'
  },
  {
    code: 'ar',
    name: 'Arabe',
    nativeName: 'العربية',
    flagSvg: 'https://flagcdn.com/w40/ae.png'
  }
];

type LanguageSelectorProps = {
  isDarkMode?: boolean;
  onLanguageChange?: (langCode: string) => void;
};

export default function LanguageSelector({ isDarkMode = true, onLanguageChange }: LanguageSelectorProps) {
  const [selectedLang, setSelectedLang] = useState<LanguageItem>(LANGUAGES[0]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCode = localStorage.getItem('novakorax_user_lang');
      if (savedCode) {
        const found = LANGUAGES.find((l) => l.code === savedCode);
        if (found) setSelectedLang(found);
      }
    }
  }, []);

  const handleSelectLanguage = (lang: LanguageItem) => {
    setSelectedLang(lang);
    setShowDropdown(false);

    if (typeof window !== 'undefined') {
      localStorage.setItem('novakorax_user_lang', lang.code);
      window.dispatchEvent(new CustomEvent('novakorax_language_changed', { detail: lang.code }));
      window.dispatchEvent(new Event('storage'));
    }

    toast.success(`🌐 Langue appliquée : ${lang.nativeName}`);

    if (onLanguageChange) {
      onLanguageChange(lang.code);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setShowDropdown(!showDropdown)}
        className={`px-3.5 py-2.5 rounded-2xl border flex items-center gap-2.5 text-xs font-mono font-bold transition-all cursor-pointer shadow-md hover:scale-[1.02] ${
          isDarkMode 
            ? 'bg-black/50 border-white/15 text-white hover:border-[#00E5FF]' 
            : 'bg-white border-slate-300 text-slate-900'
        }`}
      >
        <Globe size={16} className="text-[#00E5FF]" />

        {/* Drapeaux vectoriels circulaires HD entourés d'une fine bordure lumineuse var(--accent-primary) */}
        <div className="w-5 h-5 rounded-full overflow-hidden border-2 border-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.4)] flex-shrink-0">
          <img src={selectedLang.flagSvg} alt={selectedLang.name} className="w-full h-full object-cover" />
        </div>

        <span>{selectedLang.name}</span>
        <ChevronDown size={14} className="text-slate-400" />
      </button>

      {/* Menu Déroulant des Langues */}
      {showDropdown && (
        <div className={`absolute right-0 top-full mt-2 w-56 rounded-2xl border shadow-2xl z-50 p-1.5 backdrop-blur-2xl ${
          isDarkMode ? 'bg-[#0E244E] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-950'
        }`}>
          {LANGUAGES.map((lang) => (
            <div
              key={lang.code}
              onClick={() => handleSelectLanguage(lang)}
              className={`p-2.5 rounded-xl text-xs font-mono flex items-center justify-between cursor-pointer transition-all ${
                selectedLang.code === lang.code
                  ? 'bg-[#00E5FF]/20 text-[#00E5FF] font-bold'
                  : 'hover:bg-white/10 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full overflow-hidden border border-[#00E5FF]/50 flex-shrink-0">
                  <img src={lang.flagSvg} alt={lang.name} className="w-full h-full object-cover" />
                </div>
                <span>{lang.nativeName}</span>
              </div>
              {selectedLang.code === lang.code && <Check size={14} className="text-[#00E5FF]" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
