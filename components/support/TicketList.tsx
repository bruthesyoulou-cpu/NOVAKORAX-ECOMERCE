'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { SupportTicket } from './types';
import { toast } from 'sonner';
import { AlertCircle, Clock, CheckCircle2, UserPlus, Filter } from 'lucide-react';

type TicketListProps = {
  activeTicketId: string | null;
  onSelectTicket: (id: string) => void;
};

export default function TicketList({ activeTicketId, onSelectTicket }: TicketListProps) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [filter, setFilter] = useState<'all' | 'unassigned' | 'in_progress' | 'resolved'>('all');

  const fetchTickets = async () => {
    try {
      let query = supabase.from('support_tickets').select('*').order('created_at', { ascending: false });
      
      if (filter === 'unassigned') query = query.is('assigned_agent_id', null);
      if (filter === 'in_progress') query = query.eq('status', 'in_progress');
      if (filter === 'resolved') query = query.eq('status', 'resolved');
      
      const { data, error } = await query;
      if (!error && data) {
        setTickets(data as SupportTicket[]);
      }
    } catch (err) {}
  };

  useEffect(() => {
    let isMounted = true;
    
    fetchTickets();

    const channel = supabase.channel('support_tickets_list')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_tickets' }, () => {
        if (isMounted) fetchTickets();
      })
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [filter]);

  const handleAssign = async (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const { data, error } = await supabase.rpc('assign_ticket_to_agent', { 
        p_ticket_id: ticketId,
        // En prod: on passe current_user_id ou le backend le gère via auth.uid()
      });
      if (!error) {
        toast.success("Ticket pris en charge !");
        onSelectTicket(ticketId);
      } else {
        toast.error("Erreur lors de l'assignation");
      }
    } catch (err) {
      toast.error("Erreur d'exécution RPC");
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0A1F44]/50 border-r border-white/10 w-80 shrink-0">
      <div className="p-4 border-b border-white/10">
        <h2 className="text-lg font-black text-white flex items-center gap-2">
          <Filter size={18} className="text-[#00E5FF]" />
          File d'attente
        </h2>
        <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
          <button onClick={() => setFilter('all')} className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter === 'all' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/50' : 'bg-white/5 text-slate-400'}`}>Tous</button>
          <button onClick={() => setFilter('unassigned')} className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter === 'unassigned' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50' : 'bg-white/5 text-slate-400'}`}>Non assignés</button>
          <button onClick={() => setFilter('in_progress')} className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter === 'in_progress' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50' : 'bg-white/5 text-slate-400'}`}>En cours</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {tickets.map(ticket => (
          <div 
            key={ticket.id} 
            onClick={() => onSelectTicket(ticket.id)}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              activeTicketId === ticket.id 
                ? 'bg-[#00E5FF]/10 border-[#00E5FF]/50 shadow-[0_0_15px_rgba(0,229,255,0.2)]' 
                : 'bg-black/40 border-white/5 hover:border-white/20'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded flex items-center gap-1 ${
                ticket.priority === 'critical' ? 'bg-rose-500/20 text-rose-500' :
                ticket.priority === 'normal' ? 'bg-amber-500/20 text-amber-500' :
                'bg-emerald-500/20 text-emerald-500'
              }`}>
                {ticket.priority === 'critical' && <AlertCircle size={10} />}
                {ticket.priority}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {new Date(ticket.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
            </div>
            
            <h3 className="text-sm font-bold text-white mb-1">{ticket.subject}</h3>
            <p className="text-xs text-slate-400">Par {ticket.user_name}</p>

            {ticket.status === 'open' && !ticket.assigned_agent_id ? (
              <button 
                onClick={(e) => handleAssign(ticket.id, e)}
                className="mt-3 w-full py-1.5 rounded-lg bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/40 hover:to-teal-500/40 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
              >
                <UserPlus size={14} /> Prendre en charge
              </button>
            ) : (
              <div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-500">
                {ticket.status === 'resolved' ? (
                  <span className="flex items-center gap-1 text-emerald-500/70"><CheckCircle2 size={12} /> Résolu</span>
                ) : (
                  <span className="flex items-center gap-1 text-purple-400/70"><Clock size={12} /> En cours</span>
                )}
              </div>
            )}
          </div>
        ))}

        {tickets.length === 0 && (
          <div className="text-center p-6 text-slate-500 text-xs">
            Aucun ticket dans cette vue.
          </div>
        )}
      </div>
    </div>
  );
}
