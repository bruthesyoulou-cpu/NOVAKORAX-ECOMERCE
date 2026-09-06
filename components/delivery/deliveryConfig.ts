export type DeliveryStatus = 'pending' | 'assigned' | 'in_transit' | 'delivered' | 'cancelled';

export interface DeliveryOrder {
  id: string;
  orderNumber: string;
  storeName: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  status: DeliveryStatus;
  courierName?: string;
  aiOptimizedRoute?: string;
  foundationMicroDonation: boolean;
  createdAt: string;
}

export const MOCK_DELIVERIES: DeliveryOrder[] = [
  {
    id: 'DEL-001',
    orderNumber: 'CMD-8492',
    storeName: 'Novakorax Official Store',
    customerName: 'Dominique Khatleen',
    customerPhone: '+242 06 000 0000',
    deliveryAddress: 'Avenue de la Paix, Brazzaville',
    status: 'in_transit',
    courierName: 'Chanique Mouamba',
    aiOptimizedRoute: 'Zone Nord - Optimisé par IA (-15 min)',
    foundationMicroDonation: true,
    createdAt: '2026-07-28 14:00',
  },
  {
    id: 'DEL-002',
    orderNumber: 'CMD-8493',
    storeName: 'Heaven Terrence Hub',
    customerName: 'Theresa Youlou',
    customerPhone: '+242 05 111 2222',
    deliveryAddress: 'Centre-ville, Plateau',
    status: 'pending',
    foundationMicroDonation: true,
    createdAt: '2026-07-28 14:30',
  }
];