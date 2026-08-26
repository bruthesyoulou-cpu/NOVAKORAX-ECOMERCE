import { WebSocketHub } from './websocketHub';

export interface SupportTicket {
  id: string;
  user_id: string;
  username: string;
  category: 'payment' | 'order' | 'bug' | 'fht' | 'other';
  subject: string;
  description: string;
  status: 'open' | 'pending' | 'resolved';
  level: 1 | 2; // 1 = KATH AI, 2 = Support Humain (Escalade)
  created_at: string;
}

/**
 * 🛟 DISPATCHER DE TICKETS DE SUPPORT EN TEMPS RÉEL
 * Gère le routage intelligent (Level 1 KATH AI -> Level 2 Humain)
 */
export class TicketDispatcher {
  private static instance: TicketDispatcher;
  private hub: WebSocketHub;

  private constructor() {
    this.hub = WebSocketHub.getInstance();
    // Joindre le canal des événements critiques de support
    this.hub.joinChannel('chat', 'admin-support-tickets', () => {});
  }

  public static getInstance(): TicketDispatcher {
    if (!TicketDispatcher.instance) {
      TicketDispatcher.instance = new TicketDispatcher();
    }
    return TicketDispatcher.instance;
  }

  /**
   * Crée un ticket initial géré par l'IA KATH (Niveau 1)
   */
  public async createL1Ticket(ticket: Omit<SupportTicket, 'level' | 'status' | 'created_at'>): Promise<SupportTicket> {
    const newTicket: SupportTicket = {
      ...ticket,
      level: 1,
      status: 'open',
      created_at: new Date().toISOString()
    };

    // Publier l'ouverture du ticket
    await this.hub.broadcast('chat', 'admin-support-tickets', {
      event: 'ticket_created',
      ticket: newTicket
    });

    return newTicket;
  }

  /**
   * Escalade un ticket vers le support humain (Niveau 2)
   */
  public async escalateToL2(ticketId: string, reason: string): Promise<{ success: boolean; message: string }> {
    // 1. Émettre une alerte critique en direct vers le canal unifié admin:critical-events
    await this.hub.broadcast('drops', 'admin-critical-events', {
      severity: 'critical',
      category: 'Support Escalation',
      message: `Ticket support #${ticketId} escaladé au Niveau 2 (Humain). Raison: ${reason}`,
      timestamp: new Date().toISOString()
    });

    // 2. Diffuser la mise à jour du ticket sur le canal support
    await this.hub.broadcast('chat', 'admin-support-tickets', {
      event: 'ticket_escalated',
      ticketId,
      level: 2,
      reason
    });

    return {
      success: true,
      message: `Ticket ${ticketId} escaladé avec succès.`
    };
  }
}
