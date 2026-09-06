'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Headphones, Ticket, ShieldAlert, ArrowLeft, RefreshCw, CheckCircle, ShieldCheck } from 'lucide-react';
import { WebSocketHub } from '@/lib/realtime/websocketHub';

interface SupportTicket {
  id: string;
  username: string;
  category: string;
  subject: string;
  level: number;
  status: string;
  created_at: string;
}

export default function AdminSupportCenter() {
  const [tickets, setTickets] = useState<SupportTicket[]>([
    { id: 'TKT-9428', username: 'Zita Youlou', category: 'payment', subject: 'Échec retrait Wave', level: 2, status: 'open', created_at: new Date().toISOString() },
    { id: 'TKT-9411', username: 'Bruthes Youlou', category: 'order', subject: 'Colis non livré FHT', level: 1, status: 'open', created_at: new Date().toISOString() },
    { id: 'TKT-9412', username: 'Delice Malonga', category: 'order', subject: 'Question certificat drop exclusif', level: 1, status: 'open', created_at: new Date().toISOString() },
    { id: 'TKT-9413', username: 'Chanique Mouamba', category: 'payment', subject: 'Mise à jour coordonnées dispatch', level: 2, status: 'open', created_at: new Date().toISOString() }
  ]);

  const [criticalLogs, setCriticalLogs] = useState<string[]>([]);

  useEffect(() => {
    // Écouter le canal d'événements critiques admin
    const hub = WebSocketHub.getInstance();
    
    // Rejoindre le canal des événements critiques de support & paiement
    hub.joinChannel('drops', 'admin-critical-events', (payload: any) => {
      console.log("📢 [WebSocket Admin Page] Événement reçu :", payload);
      if (payload && payload.message) {
        setCriticalLogs(prev => [`[${new Date().toLocaleTimeString()}] ${payload.message}`, ...prev]);
        toast.warning(`⚠️ [Alerte Critique] ${payload.message}`);
      }
    });

    hub.joinChannel('chat', 'admin-support-tickets', (payload: any) => {
      if (payload && payload.event === 'ticket_escalated') {
        toast.info(`🎫 Ticket #${payload.ticketId} escaladé au Niveau 2.`);
        setTickets(prev => 
          prev.map(t => t.id === payload.ticketId ? { ...t, level: 2 } : t)
        );
      }
    });
  }, []);

  const handleResolveTicket = (ticketId: string) => {
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'resolved' } : t));
    toast.success(`Ticket #${ticketId} marqué comme résolu !`);
  };

  return (
    <div className="min-h-screen bg-[#060B16] text-white p-6 sm:p-8 font-sans">
      <header className="mb-8 flex items-center justify-between border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-red-500/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Headphones size={28} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider">Espace Support & Litiges Super Admin</h1>
            <p className="text-xs text-slate-400">Routage intelligent N1/N2 et supervision des litiges en temps réel</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Liste des Tickets Actifs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Ticket size={18} className="text-[#00E5FF]" /> Tickets Actifs (N1/N2)
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30 font-mono">
              {tickets.filter(t => t.status !== 'resolved').length} Tickets ouverts
            </span>
          </div>

          <div className="space-y-3">
            {tickets.map((t) => (
              <div key={t.id} className={`p-5 rounded-3xl border transition-all ${
                t.status === 'resolved' 
                  ? 'bg-emerald-950/10 border-emerald-500/20 opacity-60'
                  : t.level === 2
                    ? 'bg-red-950/20 border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                    : 'bg-black/30 border-white/10'
              }`}>
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black font-mono text-white">{t.id}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase ${
                        t.level === 2 ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        Niveau {t.level} {t.level === 2 ? '⚠️ Escaladé' : '🤖 KATH'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1">{t.subject}</h3>
                    <p className="text-[11px] text-slate-400">Demandeur: {t.username} • Catégorie: {t.category}</p>
                  </div>

                  {t.status !== 'resolved' && (
                    <button
                      onClick={() => handleResolveTicket(t.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle size={14} /> Résoudre
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Console de Flux d'Événements Critiques */}
        <div className="space-y-4">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <ShieldAlert size={18} className="text-red-500" /> Flux d'Incidents Critiques en Direct
          </h2>

          <div className="p-5 rounded-3xl border border-white/10 bg-black/40 h-[400px] overflow-y-auto font-mono text-[10px] space-y-3 shadow-inner">
            <div className="text-slate-500 italic">[En attente d'événements critiques...]</div>
            {criticalLogs.map((log, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-red-950/20 border border-red-500/20 text-red-300 leading-normal animate-slideDown">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
