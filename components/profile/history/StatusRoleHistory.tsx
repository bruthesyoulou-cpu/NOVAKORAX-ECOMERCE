'use client';

import { useState } from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';

type StatusRoleHistoryProps = {
  isDarkMode: boolean;
};

export default function StatusRoleHistory({ isDarkMode }: StatusRoleHistoryProps) {
  const [statuses, setStatuses] = useState([
    { id: 1, role: 'Vendeur Pro Validé', description: 'Accès administrateur accordé pour la gestion de la marketplace', date: '18 Juil 2026' },
    { id: 2, role: 'Membre Actif / Client', description: 'Création du compte et validation de l’authentification multi-canal', date: '15 Sep 2025' },
  ]);

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <ShieldCheck size={20} /> Statut & Rôles
          </h3>
          <p className="text-xs text-slate-400 mt-1">Historique des évolutions de vos privilèges et rôles au sein de l'écosystème.</p>
        </div>
      </div>

      <div className="space-y-4">
        {statuses.map((st) => (
          <div key={st.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between hover:border-[#FF7A00]/40 transition-all">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20">
                <UserCheck size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold">{st.role}</h4>
                <p className="text-xs text-slate-300 mt-0.5">{st.description}</p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-400">{st.date}</span>
          </div>
        ))}
      </div>

    </div>
  );
}