/**
 * 🔒 TYPES TYPESCRIPT - MOTEUR DE PAIEMENT SÉCURISÉ NOVAKORAX
 * Architecture Pattern Adaptateur pour Wave, Orange Money, Free Money & PayDunya
 */

export type PaymentProvider = 'paydunya' | 'wave_direct' | 'orange_money_direct';

export type PaymentMethodType = 'wave' | 'orange_money' | 'free_money' | 'card';

export type PaymentStatus = 
  | 'pending'
  | 'processing'
  | 'paid'
  | 'failed'
  | 'canceled'
  | 'refunded'
  | 'escrow_locked';

export interface InitiatePaymentRequest {
  orderId: string;
  amount: number; // en FCFA
  currency?: 'XOF' | 'EUR' | 'USD';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: PaymentMethodType;
  provider?: PaymentProvider;
  idempotencyKey: string; // Règle 3: Clé d'idempotence unique
  callbackUrl?: string;
  cancelUrl?: string;
  customData?: Record<string, any>;
}

export interface PaymentTransactionResponse {
  success: boolean;
  transactionId: string;
  orderId: string;
  status: PaymentStatus;
  paymentUrl?: string;
  qrCodeUrl?: string;
  token?: string;
  provider: PaymentProvider;
  amount: number;
  currency: string;
  message?: string;
  rawResponse?: any;
}

export interface WebhookPayload {
  transactionId: string;
  orderId: string;
  status: PaymentStatus;
  amount: number;
  signature: string;
  provider: PaymentProvider;
  rawBody: string;
  cardLastFour?: string; // Règle 4: Masquage PCI-DSS
}
