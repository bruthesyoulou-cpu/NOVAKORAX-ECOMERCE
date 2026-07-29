export type DeliveryHubMode = 'courier_app' | 'admin_supervision' | 'vendor_tracking';

export interface CourierProfile {
  id: string;
  name: string;
  phone: string;
  rating: number;
  totalDeliveries: number;
  badge: 'Fiable 🌟' | 'Elite 👑' | 'Standard';
  status: 'active' | 'busy' | 'offline';
}

export const SYSTEM_COURIERS: CourierProfile[] = [
  {
    id: 'COUR-01',
    name: 'Bruthes M.',
    phone: '+242 06 000 0000',
    rating: 4.9,
    totalDeliveries: 148,
    badge: 'Elite 👑',
    status: 'active'
  },
  {
    id: 'COUR-02',
    name: 'Jean-Pierre K.',
    phone: '+242 05 111 2222',
    rating: 4.8,
    totalDeliveries: 96,
    badge: 'Fiable 🌟',
    status: 'active'
  }
];

export const DELIVERY_HUB_CONFIG = {
  appName: 'Novakorax Delivery',
  version: '2.6.0',
  aiOptimizationEnabled: true,
  foundationPartner: 'Heaven Terrence Foundation (FHT)',
  microDonationAmountFcfa: 100,
};