/**
 * Construtores e validadores de links externos e URLs de mídia.
 * Todos os valores são sanitizados/codificados para evitar injeção de URL.
 */

const digitsOnly = (value: string) => value.replace(/\D/g, "");
const handleOnly = (value: string) =>
  value
    .trim()
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/\/.*$/, "")
    .replace(/[^a-zA-Z0-9._]/g, "");

export function whatsappUrl(phone: string, message: string): string {
  return `https://wa.me/${digitsOnly(phone)}?text=${encodeURIComponent(message)}`;
}

export function instagramUrl(handle: string): string {
  return `https://www.instagram.com/${handleOnly(handle)}/`;
}

export function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Permite apenas URLs https://, http:// ou caminhos relativos locais */
export function sanitizeMediaUrl(raw?: string | null): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function isValidMediaUrl(raw: string): boolean {
  return !raw.trim() || Boolean(sanitizeMediaUrl(raw));
}
