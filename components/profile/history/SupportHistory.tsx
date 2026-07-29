'use client';

import { useState } from 'react';
import { HelpCircle, CheckCircle2, Clock } from 'lucide-react';

type SupportHistoryProps = {
  isDarkMode: boolean;
};

export default function SupportHistory({ isDarkMode }: SupportHistoryProps) {
  const [tickets, setTickets] = useState([
    { id: 'TK-402', subject: 'Assistance configuration passerelle de paiement', status: 'Résolu', date: '10 Juil 2026' },
    { id: 'TK-389', subject: 'Question concernant la livraison express Dakar', status: 'Résolu', date: '28 Juin 2026' },
    { id: 'TK-415', subject: 'Demande de modification des informations de la boutique', status: 'En cours', date: 'Aujourd’hui' },
  ]);

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <HelpCircle size={20} /> Support & Assistance
          </h3>
          <p className="text-xs text-slate-400 mt-1">Historique de vos requêtes, tickets ouverts et résolutions auprès du support.</p>
        </div>
      </div>

      <div className="space-y-4">
        {tickets.map((tck) => (
          <div key={tck.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between hover:border-[#00E5FF]/40 transition-all">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-xs text-[#00E5FF]">{tck.id}</span>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 ${
                  tck.status === 'Résolu' 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {tck.status === 'Résolu' ? <CheckCircle2 size={10} /> : <Clock size={10} />} {tck.status}
                </span>
              </div>
              <h4 className="text-sm font-medium">{tck.subject}</h4>
            </div>
            <span className="text-[10px] font-mono text-slate-400">{tck.date}</span>
          </div>
        ))}
      </div>

    </div>
  );
}