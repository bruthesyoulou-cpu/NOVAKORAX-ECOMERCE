'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Globe, Download, Check, ShieldAlert } from 'lucide-react';

type LanguageSelectorModalProps = {
  isDarkMode: boolean;
};

export default function LanguageSelectorModal({ isDarkMode }: LanguageSelectorModalProps) {
  const [currentLang, setCurrentLang] = useState('fr');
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
    setCurrentLang(code);
    toast.success(`🌍 Langue globale mise à jour : ${label} (Appliquée sur toute l'app sauf Panel Admin).`);
  };

  const handleDownloadLanguage = (code: string, label: string) => {
    if (downloadedLangs.includes(code)) {
      handleSelectLanguage(code, label);
    } else {
      setDownloadedLangs([...downloadedLangs, code]);
      toast.success(`📥 Pack de langue "${label}" téléchargé et activé par IA Master !`);
      setCurrentLang(code);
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
              className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                currentLang === lang.code
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-500 text-cyan-300 font-bold shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                  : 'bg-black/20 border-white/10 hover:border-white/30 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{lang.flag}</span>
                <div className="text-left">
                  <div className="text-xs font-bold">{lang.label}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{lang.native}</div>
                </div>
              </div>
              {currentLang === lang.code && <Check size={16} className="text-cyan-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Langues téléchargeables */}
      <div className="space-y-3 pt-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Langues Téléchargeables (Modules IA Master)</h5>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {downloadableLanguages.map((lang) => {
            const isDownloaded = downloadedLangs.includes(lang.code);
            const isActive = currentLang === lang.code;

            return (
              <button
                key={lang.code}
                onClick={() => handleDownloadLanguage(lang.code, lang.label)}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-500/20 to-amber-500/20 border-orange-500 text-orange-300 font-bold'
                    : isDownloaded
                    ? 'bg-black/20 border-emerald-500/30 text-slate-300 hover:border-emerald-500'
                    : 'bg-black/10 border-white/5 text-slate-400 hover:bg-black/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{lang.flag}</span>
                  <div className="text-left">
                    <div className="text-xs font-bold">{lang.label}</div>
                    <div className="text-[9px] text-slate-400">{isDownloaded ? 'Installé' : 'Télécharger'}</div>
                  </div>
                </div>
                {isActive ? (
                  <Check size={14} className="text-orange-400" />
                ) : !isDownloaded ? (
                  <Download size={14} className="text-slate-400" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}