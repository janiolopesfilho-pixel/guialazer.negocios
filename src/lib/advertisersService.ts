import { initialPhotos, initialReels, type PhotoItem, type ReelItem } from "../data/businesses";
import { sanitizeMediaUrl } from "../utils/links";
import { isSupabaseConfigured, supabase } from "./supabase";

export type AdvertiserKind = "reel" | "photo";

export interface AdvertiserInput {
  id?: string;
  kind: AdvertiserKind;
  name: string;
  category: string;
  tagline: string;
  whatsapp: string;
  instagram: string;
  address: string;
  video?: string;
  poster?: string;
  photoId?: number;
  imageUrl?: string;
  alt?: string;
  ratio?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface CatalogData {
  reels: ReelItem[];
  photos: PhotoItem[];
  source: "supabase" | "unconfigured";
  error?: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MEDIA_BUCKET = "media";
const QUERY_TIMEOUT_MS = 12_000;
const UPLOAD_TIMEOUT_MS = 60_000;
const MAX_CATALOG_ROWS = 200;

export const ALLOWED_RATIOS = new Set(["4 / 5", "3 / 4", "1 / 1"]);

export class CloudAuthError extends Error {
  constructor(message = "Sua sessão expirou. Entre novamente para continuar.") {
    super(message);
    this.name = "CloudAuthError";
  }
}

export function isAuthFailure(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const status = (err as { status?: number }).status;
  const code = String((err as { code?: string }).code ?? "");
  const message = String((err as { message?: string }).message ?? "").toLowerCase();
  return (
    status === 401 ||
    code === "PGRST301" ||
    message.includes("jwt expired") ||
    message.includes("invalid jwt") ||
    message.includes("session expired")
  );
}

/** Garante que nenhuma requisição fique aguardando indefinidamente */
export function withTimeout<T>(promise: PromiseLike<T>, ms: number, timeoutMessage: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, ms);

    Promise.resolve(promise)
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        window.clearTimeout(timer);
        reject(error);
      });
  });
}

interface SupabaseAdvertiserRow {
  id: string;
  external_id: string | null;
  kind: AdvertiserKind;
  name: string;
  category: string;
  tagline: string;
  whatsapp: string;
  instagram: string;
  address: string;
  video_url: string | null;
  poster_url: string | null;
  image_url: string | null;
  pexels_photo_id: number | null;
  alt_text: string | null;
  aspect_ratio: string | null;
  is_active: boolean;
  sort_order: number;
}

function rowToReel(row: SupabaseAdvertiserRow): ReelItem {
  return {
    id: row.id,
    kind: "reel",
    name: row.name,
    category: row.category,
    tagline: row.tagline,
    whatsapp: row.whatsapp,
    instagram: row.instagram,
    address: row.address,
    video: sanitizeMediaUrl(row.video_url),
    poster: sanitizeMediaUrl(row.poster_url),
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

function rowToPhoto(row: SupabaseAdvertiserRow): PhotoItem {
  const ratio = row.aspect_ratio && ALLOWED_RATIOS.has(row.aspect_ratio) ? row.aspect_ratio : "4 / 5";
  return {
    id: row.id,
    kind: "photo",
    name: row.name,
    category: row.category,
    tagline: row.tagline,
    whatsapp: row.whatsapp,
    instagram: row.instagram,
    address: row.address,
    photoId: row.pexels_photo_id ?? undefined,
    imageUrl: sanitizeMediaUrl(row.image_url) || undefined,
    alt: row.alt_text || row.name,
    ratio,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

function assertCloudReady() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      "O banco em nuvem (Supabase) não está configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nas variáveis de ambiente para salvar alterações na nuvem."
    );
  }
  return supabase;
}

function cleanText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

/**
 * Busca os anunciantes diretamente da nuvem (Supabase) com timeout e limite de registros.
 * Não utiliza armazenamento local (localStorage).
 */
export async function fetchCatalog(options?: {
  includeInactive?: boolean;
}): Promise<CatalogData> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      reels: options?.includeInactive ? [] : initialReels,
      photos: options?.includeInactive ? [] : initialPhotos,
      source: "unconfigured",
    };
  }

  try {
    let query = supabase
      .from("advertisers")
      .select(
        "id,external_id,kind,name,category,tagline,whatsapp,instagram,address,video_url,poster_url,image_url,pexels_photo_id,alt_text,aspect_ratio,is_active,sort_order"
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .range(0, MAX_CATALOG_ROWS - 1);

    if (!options?.includeInactive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await withTimeout(
      query,
      QUERY_TIMEOUT_MS,
      "A conexão demorou mais que o esperado. Tente novamente."
    );

    if (error) {
      if (isAuthFailure(error)) {
        throw new CloudAuthError();
      }
      return {
        reels: [],
        photos: [],
        source: "supabase",
        error: "Não foi possível carregar os dados da nuvem no momento.",
      };
    }

    const rows = Array.isArray(data) ? (data as SupabaseAdvertiserRow[]) : [];
    return {
      reels: rows.filter((r) => r.kind === "reel").map(rowToReel),
      photos: rows.filter((r) => r.kind === "photo").map(rowToPhoto),
      source: "supabase",
    };
  } catch (err) {
    if (err instanceof CloudAuthError) throw err;
    return {
      reels: [],
      photos: [],
      source: "supabase",
      error:
        err instanceof Error
          ? err.message
          : "Falha de conexão ao carregar os anunciantes.",
    };
  }
}

export async function saveAdvertiser(
  input: AdvertiserInput,
  currentCount: number
): Promise<CatalogData> {
  const client = assertCloudReady();
  const safeVideo = sanitizeMediaUrl(input.video);
  const safePoster = sanitizeMediaUrl(input.poster);
  const safeImage = sanitizeMediaUrl(input.imageUrl);
  const cleanWhatsapp = input.whatsapp.replace(/\D/g, "").slice(0, 15);
  const cleanInstagram = input.instagram
    .trim()
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/\/.*$/, "")
    .replace(/[^a-zA-Z0-9._]/g, "")
    .slice(0, 30);

  const ratio =
    input.kind === "photo" && input.ratio && ALLOWED_RATIOS.has(input.ratio)
      ? input.ratio
      : input.kind === "photo"
        ? "4 / 5"
        : "9 / 16";

  const payload = {
    kind: input.kind,
    name: cleanText(input.name, 80),
    category: cleanText(input.category, 48),
    tagline: cleanText(input.tagline, 160),
    whatsapp: cleanWhatsapp,
    instagram: cleanInstagram,
    address: cleanText(input.address, 200),
    video_url: input.kind === "reel" ? safeVideo || null : null,
    poster_url: input.kind === "reel" ? safePoster || null : null,
    image_url: input.kind === "photo" ? safeImage || null : null,
    pexels_photo_id: input.kind === "photo" && input.photoId ? Number(input.photoId) : null,
    alt_text:
      input.kind === "photo" ? cleanText(input.alt || input.name, 160) : null,
    aspect_ratio: ratio,
    is_active: input.isActive !== false,
    sort_order: input.sortOrder ?? currentCount + 1,
  };

  if (input.id && UUID_REGEX.test(input.id)) {
    const { error } = await withTimeout(
      client.from("advertisers").update(payload).eq("id", input.id),
      QUERY_TIMEOUT_MS,
      "Tempo esgotado ao atualizar o anunciante. Verifique sua conexão."
    );
    if (error) {
      if (isAuthFailure(error)) throw new CloudAuthError();
      throw new Error("Não foi possível atualizar o anunciante na nuvem.");
    }
  } else {
    const { error } = await withTimeout(
      client.from("advertisers").insert(payload),
      QUERY_TIMEOUT_MS,
      "Tempo esgotado ao cadastrar o anunciante. Verifique sua conexão."
    );
    if (error) {
      if (isAuthFailure(error)) throw new CloudAuthError();
      throw new Error("Não foi possível cadastrar o anunciante na nuvem.");
    }
  }

  return fetchCatalog({ includeInactive: true });
}

function extractStoragePath(publicUrl?: string | null): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split("?")[0]);
}

export async function removeMediaIfOwned(publicUrl?: string | null): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const path = extractStoragePath(publicUrl);
  if (!path) return;
  try {
    await withTimeout(
      supabase.storage.from(MEDIA_BUCKET).remove([path]),
      QUERY_TIMEOUT_MS,
      "Tempo esgotado ao remover mídia antiga."
    );
  } catch {
    /* limpeza de arquivo antigo é melhor-esforço */
  }
}

export async function deleteAdvertiser(
  item: ReelItem | PhotoItem,
  kind: AdvertiserKind
): Promise<CatalogData> {
  const client = assertCloudReady();
  if (!UUID_REGEX.test(item.id)) {
    throw new Error("Registro inválido para exclusão na nuvem.");
  }

  const { error } = await withTimeout(
    client.from("advertisers").delete().eq("id", item.id),
    QUERY_TIMEOUT_MS,
    "Tempo esgotado ao remover o anunciante. Verifique sua conexão."
  );
  if (error) {
    if (isAuthFailure(error)) throw new CloudAuthError();
    throw new Error("Não foi possível remover o anunciante da nuvem.");
  }

  if (kind === "reel") {
    const reel = item as ReelItem;
    await Promise.all([
      removeMediaIfOwned(reel.video),
      removeMediaIfOwned(reel.poster),
    ]);
  } else {
    const photo = item as PhotoItem;
    await removeMediaIfOwned(photo.imageUrl);
  }

  return fetchCatalog({ includeInactive: true });
}

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export async function uploadMediaFile(
  file: File,
  folder: "images" | "videos"
): Promise<string> {
  const client = assertCloudReady();

  if (folder === "images") {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new Error("Formato de imagem inválido. Envie JPG, PNG ou WebP.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("A imagem excede o limite de 10 MB.");
    }
  } else {
    if (!ALLOWED_VIDEO_TYPES.has(file.type)) {
      throw new Error("Formato de vídeo inválido. Envie MP4 ou WebM.");
    }
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error("O vídeo excede o limite de 50 MB.");
    }
  }

  const rawExt = file.name.split(".").pop() || (folder === "videos" ? "mp4" : "jpg");
  const ext = rawExt.toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

  const { error } = await withTimeout(
    client.storage.from(MEDIA_BUCKET).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    }),
    UPLOAD_TIMEOUT_MS,
    "O envio demorou mais que o esperado. Tente com um arquivo menor ou conexão mais estável."
  );

  if (error) {
    if (isAuthFailure(error)) throw new CloudAuthError();
    throw new Error("Não foi possível enviar o arquivo para a nuvem. Verifique sua permissão.");
  }

  const { data } = client.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
