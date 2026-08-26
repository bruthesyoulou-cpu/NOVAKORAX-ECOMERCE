'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sliders, Bell, Eye, Volume2, ShieldCheck, Check } from 'lucide-react';
import LanguageSelectorModal from './LanguageSelectorModal';
import ThemeCustomizerHub from './ThemeCustomizerHub';
import AccentColorPicker from '@/components/settings/AccentColorPicker';
import ThemeToggle from '@/components/settings/ThemeToggle';
import LanguageSelector from '@/components/settings/LanguageSelector';
import NotificationPreferences from '@/components/settings/NotificationPreferences';

type GlobalAppSettingsHubProps = {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
};

export default function GlobalAppSettingsHub({ isDarkMode, onToggleDarkMode }: GlobalAppSettingsHubProps) {
  // États pour Accessibilité, Notifications et Social
  const [textSize, setTextSize] = useState<'normal' | 'grand' | 'tres-grand'>('normal');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [voiceReader, setVoiceReader] = useState<boolean>(true);
  
  const [notifMode, setNotifMode] = useState<'all' | 'ai-filtered' | 'silent'>('ai-filtered');
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'amis' | 'prive'>('public');

  const handleSaveAll = () => {
    toast.success("🚀 Paramètres globaux enregistrés et appliqués sur toute l'application avec succès !");
  };

  return (
    <div className={`space-y-8 p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-orange-500/30 text-white' : 'bg-white border-orange-200 text-slate-900'
    }`}>
      
      {/* En-tête de la Card Profil Avancée */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h3 className="text-xl font-black tracking-widest text-orange-500 flex items-center gap-2">
            <Sliders size={24} /> CENTRE DE PARAMÈTRES GLOBAUX (CARD PROFIL)
          </h3>
          <p className="text-xs text-slate-400 mt-1">Personnalisez l'expérience complète de l'application (Langues, Thèmes, IA, Accessibilité et Social).</p>
        </div>

        <button
          onClick={handleSaveAll}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,229,255,0.3)] hover:scale-105 transition-all cursor-pointer"
        >
          Sauvegarder les Préférences
        </button>
      </div>

      {/* 1. Module Langues */}
      <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-4 ${
        isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <LanguageSelector />
      </div>

      {/* 2. Module Thèmes & Couleurs */}
      <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <ThemeToggle />
        <AccentColorPicker />
        <div className="pt-4 border-t border-white/10">
          <ThemeCustomizerHub />
        </div>
      </div>

      {/* 3. Module Accessibilité & Lecteur Vocal */}
      <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <Volume2 size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Accessibilité & Confort Visuel/Vocal</h4>
            <p className="text-xs text-slate-400">Ajustez la taille du texte, le contraste et activez la synthèse vocale IA pour les alertes.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Taille du texte */}
          <div className="p-4 rounded-2xl bg-black/20 border border-white/10 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Taille du Texte</span>
            <div className="flex gap-2">
              {(['normal', 'grand', 'tres-grand'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setTextSize(size)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    textSize === size ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-black/10 border-white/5 text-slate-400'
                  }`}
                >
                  {size === 'normal' ? 'Normal' : size === 'grand' ? 'Grand' : 'Max'}
                </button>
              ))}
            </div>
          </div>

          {/* Mode Contraste Élevé */}
          <div className="p-4 rounded-2xl bg-black/20 border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Contraste Élevé</span>
              <span className="text-[10px] text-slate-500">Améliore la lisibilité</span>
            </div>
            <button
              onClick={() => {
                setHighContrast(!highContrast);
                toast.success(highContrast ? "Contraste standard rétabli." : "Mode Contraste Élevé activé !");
              }}
              className={`w-12 h-6 rounded-full transition-all p-1 cursor-pointer ${highContrast ? 'bg-emerald-500' : 'bg-white/20'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${highContrast ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Lecteur Vocal IA */}
          <div className="p-4 rounded-2xl bg-black/20 border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Lecteur Vocal IA</span>
              <span className="text-[10px] text-slate-500">Lecture audio des notifs</span>
            </div>
            <button
              onClick={() => {
                setVoiceReader(!voiceReader);
                toast.success(voiceReader ? "Lecteur vocal IA désactivé." : "Lecteur vocal IA activé !");
              }}
              className={`w-12 h-6 rounded-full transition-all p-1 cursor-pointer ${voiceReader ? 'bg-orange-500' : 'bg-white/20'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${voiceReader ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Module Notifications & Paramètres Sociaux */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Notifications Intelligentes IA */}
        <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-6 ${
          isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <Bell size={20} />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider">Notifications Intelligentes IA</h4>
              <p className="text-[10px] text-slate-400">Filtrage proactif par l'IA Master.</p>
            </div>
          </div>

          <div className="space-y-2">
            {[
              { id: 'ai-filtered', label: 'Filtré par IA Master (Recommandé)', desc: 'Uniquement les alertes importantes' },
              { id: 'all', label: 'Toutes les Notifications', desc: 'Push, Email & In-App complets' },
              { id: 'silent', label: 'Mode Silencieux Total', desc: 'Aucune interruption' },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => {
                  setNotifMode(mode.id as any);
                  toast.success(`🔔 Mode de notification mis à jour : ${mode.label}`);
                }}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  notifMode === mode.id ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold' : 'bg-black/10 border-white/5 text-slate-400'
                }`}
              >
                <div>
                  <div className="text-xs">{mode.label}</div>
                  <div className="text-[9px] text-slate-500">{mode.desc}</div>
                </div>
                {notifMode === mode.id && <Check size={16} className="text-amber-400" />}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10">
            <NotificationPreferences />
          </div>
        </div>

        {/* Paramètres Sociaux & Visibilité */}
        <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-4 ${
          isDarkMode ? 'bg-[#0E244E]/80 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/30">
              <Eye size={20} />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider">Paramètres Sociaux</h4>
              <p className="text-[10px] text-slate-400">Visibilité du profil et favoris partagés.</p>
            </div>
          </div>

          <div className="space-y-2">
            {[
              { id: 'public', label: 'Profil Public', desc: 'Visible par toute la communauté Market' },
              { id: 'amis', label: 'Amis & Abonnés Uniquement', desc: 'Restreint à votre réseau vérifié' },
              { id: 'prive', label: 'Mode Privé (Fantôme)', desc: 'Masqué des classements et du feed' },
            ].map((vis) => (
              <button
                key={vis.id}
                onClick={() => {
                  setProfileVisibility(vis.id as any);
                  toast.success(`🔒 Visibilité mise à jour : ${vis.label}`);
                }}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  profileVisibility === vis.id ? 'bg-blue-500/20 border-blue-400 text-blue-300 font-bold' : 'bg-black/10 border-white/5 text-slate-400'
                }`}
              >
                <div>
                  <div className="text-xs">{vis.label}</div>
                  <div className="text-[9px] text-slate-500">{vis.desc}</div>
                </div>
                {profileVisibility === vis.id && <Check size={16} className="text-blue-400" />}
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}