export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR');
}

export function formatPrice(value: number): string {
  return value.toLocaleString('fr-Fr');
}