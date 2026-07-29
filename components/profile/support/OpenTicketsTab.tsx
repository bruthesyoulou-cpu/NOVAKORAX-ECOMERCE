'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Ticket, CheckCircle2, Clock, AlertCircle, PlusCircle, MessageSquare } from 'lucide-react';

type OpenTicketsTabProps = {
  isDarkMode: boolean;
};

export default function OpenTicketsTab({ isDarkMode }: OpenTicketsTabProps) {
  const [tickets, setTickets] = useState([
    { id: 'TK-415', subject: 'Demande de modification des informations de la boutique', status: 'En cours', priority: 'Haute', date: 'Aujourd’hui' },
    { id: 'TK-402', subject: 'Assistance configuration passerelle de paiement', status: 'Résolu', priority: 'Moyenne', date: '10 Juil 2026' },
    { id: 'TK-389', subject: 'Question concernant la livraison express Dakar', status: 'Résolu', priority: 'Normale', date: '28 Juin 2026' },
  ]);

  const [newSubject, setNewSubject] = useState('');

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;

    const newTicket = {
      id: `TK-4${Math.floor(Math.random() * 90 + 10)}`,
      subject: newSubject,
      status: 'Ouvert',
      priority: 'Haute',
      date: 'À l’instant'
    };

    setTickets([newTicket, ...tickets]);
    setNewSubject('');
    toast.success("Votre ticket a été ouvert avec succès ! Un agent va l'analyser.");
  };

  return (
    <div className="space-y-6">
      
      {/* Formulaire de création de ticket */}
      <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-4 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <PlusCircle size={18} /> Ouvrir un nouveau ticket
        </h3>
        
        <form onSubmit={handleCreateTicket} className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="Décris brièvement ton problème ou ta requête..."
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-[0_0_15px_rgba(255,122,0,0.3)]"
          >
            Créer le ticket
          </button>
        </form>
      </div>

      {/* Liste des tickets */}
      <div className={`p-6 rounded-3xl border backdrop-blur-xl space-y-4 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <Ticket size={18} /> Historique & Suivi des Tickets
        </h3>

        <div className="space-y-3">
          {tickets.map((tck) => (
            <div key={tck.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:border-[#00E5FF]/40 transition-all">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-xs text-[#00E5FF]">{tck.id}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 ${
                    tck.status === 'Résolu' 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                      : tck.status === 'En cours'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30'
                  }`}>
                    {tck.status === 'Résolu' ? <CheckCircle2 size={10} /> : <Clock size={10} />} {tck.status}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Priorité : {tck.priority}</span>
                </div>
                <h4 className="text-sm font-medium">{tck.subject}</h4>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-slate-400">{tck.date}</span>
                <button 
                  onClick={() => toast.info(`Ouverture des détails du ticket ${tck.id}`)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                >
                  Voir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}