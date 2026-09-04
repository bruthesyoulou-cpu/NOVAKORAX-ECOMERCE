'use client';

import { useState } from 'react';
import TicketList from './TicketList';
import LiveChatSupport from './LiveChatSupport';
import OrderOpsPanel from './OrderOpsPanel';
import KathSupportCopilotSidebar from './KathSupportCopilotSidebar';
import { SupportTicket } from './types';
import { ShieldCheck, MessageSquare } from 'lucide-react';

export default function SupportDesk() {
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);

  // Mock du ticket actif pour propager ses infos (en prod on fetcherait le ticket spécifique)
  const activeTicketMock: SupportTicket | null = activeTicketId ? {
    id: activeTicketId,
    user_id: 'usr-1',
    user_name: 'Client ' + activeTicketId.substring(0, 4),
    order_id: 'ORD-9999',
    status: 'in_progress',
    priority: 'critical',
    subject: 'Problème de livraison urgente',
    assigned_agent_id: 'agent-123',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  } : null;

  return (
    <div className="flex h-screen bg-[#030B1C] text-white font-sans overflow-hidden">
      
      {/* 1. Colonne de gauche : File d'attente des tickets */}
      <TicketList 
        activeTicketId={activeTicketId} 
        onSelectTicket={setActiveTicketId} 
      />

      {/* 2. Centre : Console de Chat & IA */}
      <div className="flex-1 flex flex-col h-full bg-black/20">
        {activeTicketMock ? (
          <LiveChatSupport ticket={activeTicketMock} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
              <MessageSquare size={32} className="text-slate-400" />
            </div>
            <p className="text-sm font-medium">Sélectionnez un ticket pour ouvrir la console KATH.</p>
          </div>
        )}
      </div>

      {/* 3. Colonne de droite : Panneau Opérationnel (Radar & Boutons d'action) */}
      {activeTicketMock && (
        <>
          <OrderOpsPanel ticket={activeTicketMock} />
          <KathSupportCopilotSidebar ticket={activeTicketMock} />
        </>
      )}

    </div>
  );
}
