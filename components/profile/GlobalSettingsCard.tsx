'use client';

import React from 'react';
import { Sliders, Save, RefreshCw } from 'lucide-react';
import { useAccentColor } from '@/providers/AccentColorProvider';
import ThemeToggle from '@/components/settings/ThemeToggle';
import AccentColorPicker from '@/components/settings/AccentColorPicker';
import LanguageSelector from '@/components/settings/LanguageSelector';
import NotificationPreferences from '@/components/settings/NotificationPreferences';

export default function GlobalSettingsCard() {
  const { savePreferences, isSaving } = useAccentColor();

  return (
    <div className="space-y-8 p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl bg-black/40 border-white/10 text-white">
      
      {/* En-tête de la Card de Paramètres */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h3 className="text-xl font-black tracking-widest flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
            <Sliders size={24} /> CENTRE DE PARAMÈTRES GLOBAUX
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Personnalisez l'expérience complète de l'application. Les changements d'accents s'appliquent immédiatement.
          </p>
        </div>

        <button
          onClick={savePreferences}
          disabled={isSaving}
          className="px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-text)',
            boxShadow: '0 0 20px var(--accent-glow)'
          }}
        >
          {isSaving ? (
            <>
              <RefreshCw size={14} className="animate-spin" /> Enregistrement...
            </>
          ) : (
            <>
              <Save size={14} /> Sauvegarder les Préférences
            </>
          )}
        </button>
      </div>

      {/* 1. Module Langues */}
      <div className="p-6 rounded-3xl border border-white/10 bg-black/30 space-y-4">
        <LanguageSelector />
      </div>

      {/* 2. Module Thèmes & Couleurs */}
      <div className="p-6 rounded-3xl border border-white/10 bg-black/30 space-y-6">
        <ThemeToggle />
        <AccentColorPicker />
      </div>

      {/* 3. Module Notifications */}
      <div className="p-6 rounded-3xl border border-white/10 bg-black/30">
        <NotificationPreferences />
      </div>

    </div>
  );
}
