export function toIso(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

export function todayIso(): string {
    return toIso(new Date());
}

export function addDays(iso: string, days: number): string {
    const date = new Date(`${iso}T00:00:00`);
    date.setDate(date.getDate() + days);
    return toIso(date);
}

export function diffDays(from: string, to: string): number {
    const ms =
        new Date(`${to}T00:00:00`).getTime() - new Date(`${from}T00:00:00`).getTime();
    return Math.round(ms / 86_400_000);
}


export function mondayOf(iso: string): string {
    const day = new Date(`${iso}T00:00:00`).getDay();
    const offset = (day + 6) % 7;
    return addDays(iso, -offset);
}