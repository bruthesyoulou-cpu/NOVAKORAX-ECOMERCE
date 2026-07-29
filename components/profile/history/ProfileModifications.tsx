'use client';

import { useState } from 'react';
import { User, Image as ImageIcon, Sparkles } from 'lucide-react';

type ProfileModificationsProps = {
  isDarkMode: boolean;
};

export default function ProfileModifications({ isDarkMode }: ProfileModificationsProps) {
  const [modifications, setModifications] = useState([
    { id: 1, type: 'Photo de profil', detail: 'Mise à jour du portrait officiel (Avatar v3)', date: '15 Juil 2026 - 16:45' },
    { id: 2, type: 'Couverture', detail: 'Remplacement de la bannière du store Streetwear', date: '02 Juin 2026 - 11:20' },
    { id: 3, type: 'Surnom / Identifiant', detail: 'Modification du pseudo affiché en "Novakorax Pro"', date: '10 Mai 2026 - 09:15' },
  ]);

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <User size={20} /> Historique des Modifications du Profil
          </h3>
          <p className="text-xs text-slate-400 mt-1">Traçabilité complète des changements apportés à votre identité visuelle.</p>
        </div>
      </div>

      <div className="space-y-4">
        {modifications.map((mod) => (
          <div key={mod.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between hover:border-[#00E5FF]/40 transition-all">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <ImageIcon size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold">{mod.type}</h4>
                <p className="text-xs text-slate-300 mt-0.5">{mod.detail}</p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-400">{mod.date}</span>
          </div>
        ))}
      </div>

    </div>
  );
}