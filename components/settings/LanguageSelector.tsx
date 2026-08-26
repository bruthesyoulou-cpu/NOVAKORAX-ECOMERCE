'use client';

import { toast } from 'sonner';
import { Globe } from 'lucide-react';
import { useGlobalSettings } from '@/components/profile/settings/GlobalAppSettingsContext';

const LANGUAGES = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
  { code: 'wo', name: 'Wolof' },
  { code: 'ln', name: 'Lingala' },
  { code: 'li', name: 'Lari' },
  { code: 'sw', name: 'Swahili' }
];

export default function LanguageSelector() {
  const { language, setLanguage } = useGlobalSettings() as any;

  const handleSelectLanguage = (code: string, name: string) => {
    setLanguage(code);
    toast.success(`🌐 Langue système changée pour : ${name}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-slate-300">
        <Globe size={16} className="text-cyan-400" />
        <span className="text-xs font-bold uppercase tracking-wider font-mono">Internationalisation (i18n)</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleSelectLanguage(lang.code, lang.name)}
            className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
              language === lang.code
                ? 'bg-gradient-to-r from-[#00E5FF] to-blue-500 text-slate-950 border-transparent font-black shadow-md'
                : 'bg-black/30 border-white/10 text-slate-300 hover:border-white/20'
            }`}
          >
            {lang.name}
          </button>
        ))}
      </div>
    </div>
  );
}
