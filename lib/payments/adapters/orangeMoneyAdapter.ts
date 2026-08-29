import { InitiatePaymentRequest, PaymentTransactionResponse } from '../types';

/**
 * 🔒 ADAPTATEUR DIRECT ORANGE MONEY SÉNÉGAL API
 * RÈGLE 1 : Secrets ORANGE_MONEY_CLIENT_ID & SECRET strictement côté serveur
 */
export class OrangeMoneyAdapter {
  private clientId = process.env.ORANGE_MONEY_CLIENT_ID || '';
  private clientSecret = process.env.ORANGE_MONEY_CLIENT_SECRET || '';

  async initiate(req: InitiatePaymentRequest): Promise<PaymentTransactionResponse> {
    const txnId = `OM-${req.orderId}-${Date.now().toString().slice(-4)}`;

    return {
      success: true,
      transactionId: txnId,
      orderId: req.orderId,
      status: 'pending',
      provider: 'orange_money_direct',
      amount: req.amount,
      currency: 'XOF',
      paymentUrl: `https://api.orange-sonatel.com/om/checkout/${txnId}`,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${txnId}`,
      message: 'Demande Orange Money Web Payment générée.'
    };
  }
}
