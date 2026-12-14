import type { Room } from './room';

export interface AvailableRoom extends Room {
  totalPrice: number;
}

export interface AvailabilityResult {
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  rooms: AvailableRoom[];
}