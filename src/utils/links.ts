/**
 * Construtores de links externos.
 * Todos os valores são sanitizados/codificados para evitar injeção de URL.
 */

const digitsOnly = (value: string) => value.replace(/\D/g, "");
const handleOnly = (value: string) => value.replace(/[^a-zA-Z0-9._]/g, "");

export function whatsappUrl(phone: string, message: string): string {
  return `https://wa.me/${digitsOnly(phone)}?text=${encodeURIComponent(message)}`;
}

export function instagramUrl(handle: string): string {
  return `https://www.instagram.com/${handleOnly(handle)}/`;
}

export function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
