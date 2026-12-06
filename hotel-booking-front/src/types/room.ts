export interface Room {
    id: number;
    number: string;
    type: string;
    capacity: number;
    pricePerNight: number;
    isActive: boolean;
}