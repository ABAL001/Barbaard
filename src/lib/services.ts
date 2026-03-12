import { Service } from '@/types';

export const SERVICES: Service[] = [
  { id: 'kindersnit', name: 'Kindersnit <10j', price: 2000, duration: 20 },
  { id: 'trim-hoofd', name: 'Heren Trim Hoofd', price: 1700, duration: 15 },
  { id: 'trim-baard', name: 'Heren Trim Baard', price: 2200, duration: 15 },
  { id: 'herensnit', name: 'Herensnit', price: 2800, duration: 25 },
  { id: 'scheren-baard-contour', name: 'Scheren Baard Contour', price: 3200, duration: 25 },
  { id: 'scheren-baard-full', name: 'Scheren Baard Full', price: 3800, duration: 40 },
  { id: 'scheren-hoofd', name: 'Scheren Hoofd', price: 3800, duration: 35 },
  { id: 'herensnit-trim-baard', name: 'Herensnit + Trim Baard', price: 4500, duration: 35 },
  { id: 'herensnit-scheren-contour', name: 'Herensnit + Scheren Baard Contour', price: 5400, duration: 45 },
  { id: 'herensnit-scheren-full', name: 'Herensnit + Scheren Baard Full', price: 6000, duration: 60 },
  { id: 'trim-hoofd-trim-baard', name: 'Trim hoofd + Trim Baard', price: 3500, duration: 25 },
  { id: 'trim-hoofd-scheren-contour', name: 'Trim Hoofd + Scheren Baard Contour', price: 4900, duration: 35 },
  { id: 'trim-hoofd-scheren-full', name: 'Trim Hoofd + Scheren Baard Full', price: 5400, duration: 50 },
  { id: 'scheren-hoofd-trim-baard', name: 'Scheren hoofd + Trim baard', price: 5400, duration: 45 },
  { id: 'scheren-hoofd-scheren-contour', name: 'Scheren hoofd + Scheren Baard Contour', price: 6300, duration: 55 },
  { id: 'scheren-hoofd-scheren-full', name: 'Scheren hoofd + Scheren Baard Full', price: 6900, duration: 70 },
];

export function getServiceById(id: string): Service | undefined {
  return SERVICES.find(s => s.id === id);
}

export function formatPrice(cents: number): string {
  return `€ ${(cents / 100).toFixed(2).replace('.', ',')}`;
}
