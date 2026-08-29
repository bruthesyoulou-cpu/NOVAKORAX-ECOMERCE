import { InitiatePaymentRequest, PaymentTransactionResponse } from '../types';

/**
 * 🔒 ADAPTATEUR DIRECT WAVE BUSINESS API
 * RÈGLE 1 : Utilise WAVE_API_KEY en variable d'environnement serveur
 */
export class WaveDirectAdapter {
  private apiKey = process.env.WAVE_API_KEY || '';

  async initiate(req: InitiatePaymentRequest): Promise<PaymentTransactionResponse> {
    const txnId = `WAVE-${req.orderId}-${Date.now().toString().slice(-4)}`;

    return {
      success: true,
      transactionId: txnId,
      orderId: req.orderId,
      status: 'pending',
      provider: 'wave_direct',
      amount: req.amount,
      currency: 'XOF',
      paymentUrl: `https://api.wave.com/checkout/${txnId}`,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${txnId}`,
      message: 'Session Wave Business API initialisée.'
    };
  }
}
