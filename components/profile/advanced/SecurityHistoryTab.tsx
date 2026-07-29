'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldAlert, ShieldCheck, History, Laptop, Smartphone } from 'lucide-react';

type SecurityHistoryTabProps = {
  isDarkMode: boolean;
};

export default function SecurityHistoryTab({ isDarkMode }: SecurityHistoryTabProps) {
  const [logs] = useState([
    { id: 1, device: 'MacBook Pro M3 (Dakar, Sénégal)', type: 'Biométrie validée', status: 'Sécurisé', time: 'Aujourd’hui, 14:12' },
    { id: 2, device: 'iPhone 15 Pro (Dakar, Sénégal)', type: 'Reconnaissance Faciale', status: 'Sécurisé', time: 'Hier, 19:45' },
    { id: 3, device: 'Appareil inconnu (Tentative IP suspecte)', type: 'Clé API / Token', status: 'Bloqué', time: '18 Juil 2026' },
  ]);

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <History size={20} /> Journal & Historique de Sécurité
          </h3>
          <p className="text-xs text-slate-400 mt-1">Suivi en temps réel de toutes les connexions et tentatives d'accès à votre compte.</p>
        </div>

        <div className="space-y-3">
          {logs.map((log) => (
            <div key={log.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:border-[#00E5FF]/40 transition-all">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${log.status === 'Bloqué' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {log.status === 'Bloqué' ? <ShieldAlert size={18} /> : <ShieldCheck size={18} />}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold">{log.device}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      log.status === 'Bloqué' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {log.status}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-slate-400">{log.type} • {log.time}</p>
                </div>
              </div>
              <button
                onClick={() => toast.info(`Détails du journal de sécurité pour l'appareil #${log.id}`)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
              >
                Inspecter
              </button>
            </div>
          ))}
        </div>

      </div>

    </div>
  );
}