import { InitiatePaymentRequest, PaymentTransactionResponse } from './types';
import { PaydunyaAdapter } from './adapters/paydunyaAdapter';
import { WaveDirectAdapter } from './adapters/waveDirectAdapter';
import { OrangeMoneyAdapter } from './adapters/orangeMoneyAdapter';
import { logPaymentAuditEvent } from './security/paymentAuditLogger';

/**
 * 🔒 SERVICE CENTRALISÉ DES PASSERELLES DE PAIEMENT - NOVAKORAX
 * Pattern Adaptateur pour Wave, Orange Money, Free Money, PayDunya & Cartes Bancaires
 */
export class PaymentAggregatorService {
  private paydunya = new PaydunyaAdapter();
  private wave = new WaveDirectAdapter();
  private orangeMoney = new OrangeMoneyAdapter();

  private static processedIdempotencyKeys = new Set<string>();

  async processPayment(req: InitiatePaymentRequest): Promise<PaymentTransactionResponse> {
    // 🛡️ RÈGLE 3: Verrouillage atomique et idempotence
    if (PaymentAggregatorService.processedIdempotencyKeys.has(req.idempotencyKey)) {
      throw new Error(`[IDEMPOTENCE] Transaction ${req.idempotencyKey} déjà en cours de traitement. Double clic bloqué.`);
    }

    PaymentAggregatorService.processedIdempotencyKeys.add(req.idempotencyKey);

    try {
      let res: PaymentTransactionResponse;

      // Routage souverain
      if (req.provider === 'wave_direct' || (req.paymentMethod === 'wave' && process.env.WAVE_API_KEY)) {
        res = await this.wave.initiate(req);
      } else if (req.provider === 'orange_money_direct' || (req.paymentMethod === 'orange_money' && process.env.ORANGE_MONEY_CLIENT_SECRET)) {
        res = await this.orangeMoney.initiate(req);
      } else {
        // Agrégateur PayDunya pour Wave, OM, Free Money et Cartes
        res = await this.paydunya.initiate(req);
      }

      // 🛡️ RÈGLE 4: Audit logger PCI-DSS avec masquage des données sensibles
      await logPaymentAuditEvent({
        transactionId: res.transactionId,
        orderId: req.orderId,
        provider: res.provider,
        status: res.status,
        amount: req.amount,
        customerEmail: req.customerEmail
      });

      return res;
    } finally {
      setTimeout(() => {
        PaymentAggregatorService.processedIdempotencyKeys.delete(req.idempotencyKey);
      }, 5000);
    }
  }
}

export const paymentAggregatorService = new PaymentAggregatorService();

/**
 * 🛠️ MÉTHODE D'ENTRÉE UNIQUE REQUISE PAR LE CAHIER DES CHARGES :
 * export async function initializePayment(params: { ... })
 */
export async function initializePayment(params: {
  orderId: string;
  amountFcfa: number;
  paymentMethod: 'wave' | 'orange_money' | 'free_money' | 'card' | 'cash_on_delivery';
  customerPhone?: string;
  customerEmail?: string;
  customData?: Record<string, any>;
}): Promise<{
  success: boolean;
  transactionToken: string;
  paymentUrl?: string;
  qrCodeUrl?: string;
  message: string;
}> {
  // Cas particulier : Paiement à la livraison
  if (params.paymentMethod === 'cash_on_delivery') {
    const codToken = `COD-TOKEN-${params.orderId}-${Date.now().toString().slice(-4)}`;
    return {
      success: true,
      transactionToken: codToken,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${codToken}`,
      message: 'Commande validée en mode Paiement à la Livraison.'
    };
  }

  const idempotencyKey = `IDEM-${params.orderId}-${params.paymentMethod}-${Date.now()}`;

  const req: InitiatePaymentRequest = {
    orderId: params.orderId,
    amount: params.amountFcfa,
    paymentMethod: (params.paymentMethod as any) === 'cash_on_delivery' ? 'wave' : params.paymentMethod,
    customerPhone: params.customerPhone || '+221 77 000 00 00',
    customerEmail: params.customerEmail || 'client@novakorax.com',
    customerName: params.customData?.customerName || 'Client Novakorax',
    idempotencyKey,
    customData: params.customData
  };

  const res = await paymentAggregatorService.processPayment(req);

  return {
    success: res.success,
    transactionToken: res.transactionId,
    paymentUrl: res.paymentUrl,
    qrCodeUrl: res.qrCodeUrl,
    message: res.message || 'Paiement initialisé avec succès.'
  };
}
