export type DeliveryStatus = 'PENDING' | 'DELIVERED' | 'FAILED';

export interface Delivery {
  id: string;
  town: string;
  address: string;
  name: string;
  phone: string;
  quantity: number;
  price: number;
  paymentMethod: 'Készpénz' | 'Bankkártya';
  status: DeliveryStatus;
  rowIndex?: number;
}

export interface RefuelEntry {
  id: string;
  amount: number;
  date: string;
}

export interface DailyStats {
  cashCollected: number;
  cardCollected: number;
  totalDeliveries: number;
  successfulDeliveries: number;
  failedDeliveries: number;
  pendingDeliveries: number;
}
