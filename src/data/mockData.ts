import type { Delivery } from './types';

export const mockDeliveries: Delivery[] = [
  {
    id: '1',
    town: 'Budapest',
    address: 'Kossuth Lajos tér 1-3.',
    name: 'Kovács János',
    phone: '+36301234567',
    quantity: 2,
    price: 15000,
    paymentMethod: 'Készpénz',
    status: 'PENDING',
  },
  {
    id: '2',
    town: 'Debrecen',
    address: 'Piac utca 20.',
    name: 'Nagy Anna',
    phone: '+36209876543',
    quantity: 1,
    price: 8500,
    paymentMethod: 'Bankkártya',
    status: 'PENDING',
  },
  {
    id: '3',
    town: 'Szeged',
    address: 'Kárász utca 5.',
    name: 'Szabó Péter',
    phone: '+36705554433',
    quantity: 3,
    price: 22000,
    paymentMethod: 'Készpénz',
    status: 'PENDING',
  },
];
