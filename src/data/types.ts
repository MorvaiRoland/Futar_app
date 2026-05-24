export type DeliveryStatus = 'PENDING' | 'DELIVERED' | 'FAILED';
export type CarType = 'Fehér Ford' | 'Piros Ford';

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
  date?: string;
  tourId?: string;
}

export interface Tour {
  id: string;          // e.g. "2026-05-24-1"
  date: string;        // e.g. "2026-05-24"
  tourIndex: string;   // e.g. "1"
  deliveries: Delivery[];
}

export interface CarLog {
  date: string;
  tourId: string;
  car: CarType;
  startKm: number;
  endKm?: number;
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
