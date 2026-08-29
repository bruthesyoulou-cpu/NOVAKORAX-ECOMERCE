import { supabase } from '@/utils/supabaseClient';

/**
 * 🔒 RÈGLE DE SÉCURITÉ 4 : CONFORMITÉ PCI-DSS & JOURNALISATION SÉCURISÉE DES TRANSACTIONS
 * Ne conserve aucun CVV ni numéro de carte complet. Masque les données sensibles.
 */
export async function logPaymentAuditEvent(event: {
  transactionId: string;
  orderId: string;
  provider: string;
  status: string;
  amount: number;
  customerEmail: string;
  cardLastFour?: string;
  details?: Record<string, any>;
}) {
  try {
    const sanitizedDetails = {
      ...event.details,
      // Masquage strict des données bancaires sensibles
      card_number: undefined,
      cvv: undefined,
      card_last_four: event.cardLastFour || undefined,
      timestamp: new Date().toISOString()
    };

    await supabase.from('audit_logs').insert({
      admin: 'SYSTEM PAYMENT ENGINE',
      action: `Paiement ${event.status.toUpperCase()} (${event.provider})`,
      category: 'Finances',
      status: event.status === 'paid' ? 'Succès' : 'En cours',
      details: {
        transaction_id: event.transactionId,
        order_id: event.orderId,
        amount: event.amount,
        email: event.customerEmail,
        ...sanitizedDetails
      }
    }).catch(() => {});
  } catch (err) {
    console.warn("Audit logger notice:", err);
  }
}
