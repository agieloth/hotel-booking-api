export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
    return Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / MS_PER_DAY);
}