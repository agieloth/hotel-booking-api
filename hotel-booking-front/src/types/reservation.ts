// import type { Client } from "./client";
// import type { Room } from "./room";

export type ReservationStatus = 'confirmed' | 'cancelled' | 'completed';

export interface Reservation {
    id: number,
    clientId: number,
    roomId: number,
    room: number,
    checkIn: string,
    checkOut: string,
    guests: number,
    totalPrice: number,
    status: ReservationStatus,
    createdAt: string,
}