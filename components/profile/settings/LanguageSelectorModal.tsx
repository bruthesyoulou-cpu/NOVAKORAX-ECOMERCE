'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Globe, Download, Check, ShieldAlert } from 'lucide-react';
import { useGlobalApp } from '@/providers/GlobalAppProvider';

type LanguageSelectorModalProps = {
  isDarkMode: boolean;
};

export default function LanguageSelectorModal({ isDarkMode }: LanguageSelectorModalProps) {
  const { language, setLanguage } = useGlobalApp();
  const [downloadedLangs, setDownloadedLangs] = useState<string[]>(['wo', 'ln']);

  const baseLanguages = [
    { code: 'fr', label: 'Français', flag: '🇫🇷', native: 'Français' },
    { code: 'en', label: 'Anglais', flag: '🇬🇧', native: 'English' },
    { code: 'wo', label: 'Wolof', flag: '🇸🇳', native: 'Wolof' },
    { code: 'ln', label: 'Lingala', flag: '🇨🇩/🇨🇬', native: 'Lingala' },
  ];

  const downloadableLanguages = [
    { code: 'es', label: 'Espagnol', flag: '🇪🇸', native: 'Español' },
    { code: 'ar', label: 'Arabe', flag: '🇸🇦', native: 'العربية' },
    { code: 'pt', label: 'Portugais', flag: '🇵🇹', native: 'Português' },
    { code: 'sw', label: 'Swahili', flag: '🇹🇿', native: 'Kiswahili' },
    { code: 'de', label: 'Allemand', flag: '🇩🇪', native: 'Deutsch' },
    { code: 'zh', label: 'Chinois', flag: '🇨🇳', native: '中文' },
    { code: 'yo', label: 'Yoruba', flag: '🇳🇬', native: 'Yorùbá' },
  ];

  const handleSelectLanguage = (code: string, label: string) => {
    setLanguage(code as any);
  };

  const handleDownloadLanguage = (code: string, label: string) => {
    if (downloadedLangs.includes(code)) {
      handleSelectLanguage(code, label);
    } else {
      setDownloadedLangs([...downloadedLangs, code]);
      toast.success(`📥 Pack de langue "${label}" téléchargé et activé par IA Master !`);
      setLanguage(code as any);
    }
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <Globe size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Paramètres de Langue Globaux</h4>
            <p className="text-xs text-slate-400">Modifie l'affichage de l'app (Le Panel Admin reste en langue par défaut sécurisée).</p>
          </div>
        </div>
        <span className="text-[10px] font-mono px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center gap-1">
          <ShieldAlert size={12} /> Sécurité Admin Active
        </span>
      </div>

      {/* Langues intégrées */}
      <div className="space-y-3">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Langues Principales</h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {baseLanguages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleSelectLanguage(lang.code, lang.label)}
              className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                language === lang.code
                  ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.15)]'
                  : 'bg-black/20 border-white/5 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{lang.flag}</span>
                <div>
                  <span className="text-sm font-bold block">{lang.label}</span>
                  <span className="text-xs opacity-50 font-mono">{lang.native}</span>
                </div>
              </div>
              {language === lang.code && <Check size={16} />}
            </button>
          ))}
        </div>

        {/* Extensions IA — Langues en Cloud */}
        <div className="pt-4 border-t border-white/10">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <Download size={14} /> Téléchargement IA Cloud (Instant)
          </h5>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {downloadableLanguages.map((lang) => {
              const isDownloaded = downloadedLangs.includes(lang.code);
              const isActive = language === lang.code;

              return (
                <button
                  key={lang.code}
                  onClick={() => handleDownloadLanguage(lang.code, lang.label)}
                  className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400'
                      : isDownloaded
                      ? 'bg-black/20 border-white/10 hover:bg-white/5'
                      : 'bg-black/40 border-dashed border-white/10 text-slate-500 hover:text-white hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{lang.flag}</span>
                    <span className="text-xs font-bold">{lang.label}</span>
                  </div>
                  {isActive ? (
                    <Check size={14} />
                  ) : !isDownloaded ? (
                    <Download size={14} className="opacity-50" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}