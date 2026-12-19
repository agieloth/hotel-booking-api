export interface Room {
    id: number;
    number: string;
    type: string;
    capacity: number;
    pricePerNight: number;
    isActive: boolean;
    // pour quand la chambre est archivée
    deletedAt?: string | null;
}

export interface RoomDeletionResult {
    deleted: true;
    archived: boolean;
}

export interface RoomFormData {
    number: string;
    type: string;
    capacity: number;
    pricePerNight: number;
    isActive: boolean;
}