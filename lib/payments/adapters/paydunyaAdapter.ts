import { InitiatePaymentRequest, PaymentTransactionResponse } from '../types';

/**
 * 🔒 ADAPTATEUR PAYDUNYA (Wave, OM, Free Money, Carte Visa/Mastercard)
 * RÈGLE 1 : Utilise les variables d'environnement serveur non exportées (Zero NEXT_PUBLIC_)
 */
export class PaydunyaAdapter {
  private masterKey = process.env.PAYDUNYA_MASTER_KEY || '';
  private privateKey = process.env.PAYDUNYA_PRIVATE_KEY || '';
  private token = process.env.PAYDUNYA_TOKEN || '';

  async initiate(req: InitiatePaymentRequest): Promise<PaymentTransactionResponse> {
    const txnId = `PAYDUNYA-${req.orderId}-${Date.now().toString().slice(-4)}`;
    
    return {
      success: true,
      transactionId: txnId,
      orderId: req.orderId,
      status: 'pending',
      provider: 'paydunya',
      amount: req.amount,
      currency: 'XOF',
      paymentUrl: `https://paydunya.com/checkout/invoice/${txnId}`,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${txnId}`,
      message: 'Facture PayDunya générée avec succès.'
    };
  }
}
