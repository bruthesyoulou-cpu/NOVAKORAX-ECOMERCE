'use client';
import { useState } from 'react';
import TicketList from './TicketList';
import LiveChatSupport from './LiveChatSupport';
import TicketOperationsSidebar from './TicketOperationsSidebar';
import KathSupportCopilotSidebar from './KathSupportCopilotSidebar';
import CouriersFleetView from './CouriersFleetView';
import VendorsAtelierView from './VendorsAtelierView';
import { SupportTicket } from './types';
import { MessageSquare, Headphones, Motorbike, Store } from 'lucide-react';

export default function SupportDesk() {
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [mainTab, setMainTab] = useState<'tickets' | 'fleet' | 'vendors'>('tickets');

  // Mock du ticket actif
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
    <div className="flex flex-col h-screen bg-[#030B1C] text-white font-sans overflow-hidden">
      
      {/* 1. Barre de navigation supérieure (TopBar) */}
      <div className="flex items-center gap-2 p-3 border-b border-white/10 bg-black/40 z-20 shrink-0">
        <div className="text-xl font-black text-white mr-6 uppercase tracking-widest pl-2">
          NX<span className="text-[#00E5FF]">SUPPORT</span>
        </div>
        
        <button 
          onClick={() => setMainTab('tickets')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-2 transition-all ${mainTab === 'tickets' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
        >
          <Headphones size={16} /> Tickets & Litiges
        </button>
        
        <button 
          onClick={() => setMainTab('fleet')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-2 transition-all ${mainTab === 'fleet' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
        >
          <Motorbike size={16} /> Flotte Livreurs & GPS
        </button>
        
        <button 
          onClick={() => setMainTab('vendors')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-2 transition-all ${mainTab === 'vendors' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
        >
          <Store size={16} /> Ateliers Vendeurs
        </button>
      </div>

      {/* 2. Conteneur principal */}
      <div className="flex-1 flex overflow-hidden relative">
        {mainTab === 'tickets' && (
          <>
            <TicketList 
              activeTicketId={activeTicketId} 
              onSelectTicket={setActiveTicketId} 
            />

            <div className="flex-1 flex flex-col h-full bg-black/20">
              {activeTicketMock ? (
                <LiveChatSupport ticket={activeTicketMock} />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                    <MessageSquare size={32} className="text-slate-400" />
                  </div>
                  <p className="text-sm font-medium">Sélectionnez un ticket pour ouvrir la console.</p>
                </div>
              )}
            </div>

            {/* Volet Droit Combiné : KATH + Opérations */}
            {activeTicketMock && (
              <div className="flex h-full">
                <TicketOperationsSidebar ticket={activeTicketMock} />
                <KathSupportCopilotSidebar ticket={activeTicketMock} />
              </div>
            )}
          </>
        )}

        {mainTab === 'fleet' && <CouriersFleetView />}
        {mainTab === 'vendors' && <VendorsAtelierView />}
      </div>
    </div>
  );
}
