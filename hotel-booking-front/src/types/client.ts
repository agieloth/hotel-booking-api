export interface Client {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    createdAt: string;
}

export interface ClientFormData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
}