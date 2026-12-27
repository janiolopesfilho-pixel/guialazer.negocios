import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from "react";
import type { Session } from "@supabase/supabase-js";
import type { PhotoItem, ReelItem } from "../data/businesses";
import {
  CloudAuthError,
  deleteAdvertiser,
  fetchCatalog,
  saveAdvertiser,
  uploadMediaFile,
  withTimeout,
  type AdvertiserInput,
  type AdvertiserKind,
} from "../lib/advertisersService";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { cn } from "../utils/cn";
import { sanitizeMediaUrl } from "../utils/links";
import {
  CloseIcon,
  EditIcon,
  ImageIcon,
  LogOutIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  TrashIcon,
  UploadIcon,
  UsersIcon,
  VideoIcon,
} from "./Icons";
import { LoginScreen } from "./LoginScreen";

type AdminTab = "all" | "reels" | "photos";

interface Props {
  onClose: () => void;
  onCatalogUpdated: (next: { reels: ReelItem[]; photos: PhotoItem[] }) => void;
}

function getPhotoPreview(photo: PhotoItem): string {
  const custom = sanitizeMediaUrl(photo.imageUrl);
  if (custom) return custom;
  if (photo.photoId) {
    return `https://images.pexels.com/photos/${photo.photoId}/pexels-photo-${photo.photoId}.jpeg?auto=compress&cs=tinysrgb&w=400`;
  }
  return "/og-image.jpg";
}

function emptyForm(kind: AdvertiserKind): AdvertiserInput {
  return {
    kind,
    name: "",
    category: "",
    tagline: "",
    whatsapp: "",
    instagram: "",
    address: "",
    video: "",
    poster: "",
    imageUrl: "",
    photoId: undefined,
    alt: "",
    ratio: "4 / 5",
    isActive: true,
  };
}

interface UploadDropzoneProps {
  label: string;
  helperText: string;
  accept: string;
  kind: "image" | "video";
  previewUrl: string;
  uploading: boolean;
  required?: boolean;
  aspectClass?: string;
  onSelectFile: (file: File) => void;
  onClear?: () => void;
}

function UploadDropzone({
  label,
  helperText,
  accept,
  kind,
  previewUrl,
  uploading,
  required,
  aspectClass = "aspect-[16/10]",
  onSelectFile,
  onClear,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && !uploading) onSelectFile(file);
  };

  return (
    <div>
      <span className="mb-1.5 block font-label text-xs font-semibold text-ink">
        {label} {required ? "*" : ""}
      </span>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onSelectFile(file);
        }}
      />

      {previewUrl ? (
        <div className="overflow-hidden rounded-2xl border border-sand-200 bg-sand-50">
          <div className={cn("relative w-full overflow-hidden bg-sand-100", aspectClass)}>
            {kind === "video" ? (
              <video
                src={previewUrl}
                controls
                playsInline
                preload="metadata"
                className="size-full object-cover"
              />
            ) : (
              <img
                src={previewUrl}
                alt={label}
                className="size-full object-cover"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
            <span className="text-xs font-medium text-emerald-700">
              {uploading ? "Enviando novo arquivo..." : "Arquivo salvo na nuvem"}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3 py-1 text-xs font-semibold text-terra-700 transition-colors hover:bg-sand-100 disabled:opacity-50"
              >
                <UploadIcon className="size-3.5" />
                <span>{uploading ? "Enviando..." : "Trocar arquivo"}</span>
              </button>
              {onClear && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={onClear}
                  className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium text-ink-soft hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  Remover
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !uploading && inputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !uploading) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-colors",
            dragging
              ? "border-terra-500 bg-terra-100/40"
              : "border-sand-300 bg-sand-50/70 hover:border-terra-400 hover:bg-sand-100/60",
            uploading && "pointer-events-none opacity-65"
          )}
        >
          <div className="grid size-11 place-items-center rounded-full bg-white text-terra-600 shadow-xs">
            {kind === "video" ? (
              <VideoIcon className="size-5" />
            ) : (
              <ImageIcon className="size-5" />
            )}
          </div>
          <p className="mt-3 text-sm font-semibold text-ink">
            {uploading
              ? "Enviando arquivo para a nuvem..."
              : `Clique ou arraste para enviar ${kind === "video" ? "um vídeo" : "uma imagem"}`}
          </p>
          <p className="mt-1 text-xs text-ink-soft">{helperText}</p>
        </div>
      )}
    </div>
  );
}

export function AdminPanel({ onClose, onCatalogUpdated }: Props) {
  // Autenticação estritamente em nuvem (Supabase Auth)
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isSupabaseConfigured);
  const [authError, setAuthError] = useState("");

  // Dados e estado do painel
  const [tab, setTab] = useState<AdminTab>("all");
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | undefined>(undefined);

  // Editor modal
  const [editing, setEditing] = useState<AdvertiserInput | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<"video" | "poster" | "imageUrl" | null>(
    null
  );

  // Trava scroll de fundo e permite fechar com Escape
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (editing) {
          setEditing(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(feedbackTimerRef.current);
    };
  }, [editing, onClose]);

  // Evita indexação do painel administrativo por buscadores
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    const prevContent = meta?.content ?? "";
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";
    return () => {
      if (created) {
        meta?.remove();
      } else if (meta) {
        meta.content = prevContent;
      }
    };
  }, []);

  // Valida sessão e usuário diretamente no servidor Supabase com timeout
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;
    const verifyUser = async () => {
      try {
        const [{ data: sessionData }, { data: userData, error: userError }] =
          await withTimeout(
            Promise.all([supabase!.auth.getSession(), supabase!.auth.getUser()]),
            10_000,
            "Tempo esgotado ao verificar sua sessão."
          );
        if (cancelled) return;
        if (userError || !userData.user || !sessionData.session) {
          setSession(null);
        } else {
          setSession(sessionData.session);
        }
      } catch {
        if (!cancelled) {
          setSession(null);
          setAuthError("Não foi possível verificar sua sessão agora. Entre novamente.");
        }
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    };

    verifyUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!cancelled) setSession(nextSession);
    });
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const showMessage = (type: "ok" | "err", text: string) => {
    window.clearTimeout(feedbackTimerRef.current);
    setFeedback({ type, text });
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const handleAuthExpired = async (message: string) => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setEditing(null);
    setSession(null);
    setAuthError(message);
  };

  // Carrega todos os itens da nuvem (incluindo ocultos) após autenticar
  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    setLoading(true);
    fetchCatalog({ includeInactive: true })
      .then((data) => {
        if (cancelled) return;
        if (data.error) {
          showMessage("err", data.error);
        }
        setReels(data.reels);
        setPhotos(data.photos);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof CloudAuthError) {
          handleAuthExpired(err.message);
        } else {
          showMessage("err", "Não foi possível carregar os anunciantes da nuvem.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const r of reels) if (r.category.trim()) set.add(r.category.trim());
    for (const p of photos) if (p.category.trim()) set.add(p.category.trim());
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [reels, photos]);

  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list: Array<{ kind: AdvertiserKind; item: ReelItem | PhotoItem }> = [
      ...(tab === "all" || tab === "reels"
        ? reels.map((item) => ({ kind: "reel" as const, item }))
        : []),
      ...(tab === "all" || tab === "photos"
        ? photos.map((item) => ({ kind: "photo" as const, item }))
        : []),
    ];

    return list.filter(({ item }) => {
      if (categoryFilter !== "Todas" && item.category !== categoryFilter) return false;
      if (!term) return true;
      return (
        item.name.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term) ||
        item.tagline.toLowerCase().includes(term)
      );
    });
  }, [tab, reels, photos, search, categoryFilter]);

  const handleLoginSuccess = async () => {
    if (!supabase) return;
    setAuthError("");
    try {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
    } catch {
      setAuthError("Não foi possível carregar sua sessão. Tente novamente.");
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setSession(null);
    onClose();
  };

  const openEdit = (kind: AdvertiserKind, item: ReelItem | PhotoItem) => {
    if (kind === "reel") {
      const r = item as ReelItem;
      setEditing({
        id: r.id,
        kind: "reel",
        name: r.name,
        category: r.category,
        tagline: r.tagline,
        whatsapp: r.whatsapp,
        instagram: r.instagram,
        address: r.address,
        video: r.video,
        poster: r.poster,
        isActive: r.isActive !== false,
        sortOrder: r.sortOrder,
      });
    } else {
      const p = item as PhotoItem;
      setEditing({
        id: p.id,
        kind: "photo",
        name: p.name,
        category: p.category,
        tagline: p.tagline,
        whatsapp: p.whatsapp,
        instagram: p.instagram,
        address: p.address,
        imageUrl: p.imageUrl || "",
        photoId: p.photoId,
        alt: p.alt,
        ratio: p.ratio || "4 / 5",
        isActive: p.isActive !== false,
        sortOrder: p.sortOrder,
      });
    }
  };

  const handleUpload = async (field: "video" | "poster" | "imageUrl", file: File) => {
    setUploadingField(field);
    try {
      const folder = field === "video" ? "videos" : "images";
      const publicUrl = await uploadMediaFile(file, folder);
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              [field]: publicUrl,
              ...(field === "imageUrl" ? { photoId: undefined } : {}),
            }
          : prev
      );
      showMessage("ok", "Arquivo enviado para a nuvem com sucesso.");
    } catch (err) {
      if (err instanceof CloudAuthError) {
        await handleAuthExpired(err.message);
      } else {
        showMessage("err", err instanceof Error ? err.message : "Erro ao enviar arquivo.");
      }
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    if (uploadingField) {
      showMessage("err", "Aguarde o término do envio do arquivo.");
      return;
    }
    if (!editing.name.trim() || !editing.category.trim() || !editing.tagline.trim()) {
      showMessage("err", "Preencha nome, categoria e descrição.");
      return;
    }
    if (editing.kind === "reel" && !editing.video?.trim()) {
      showMessage("err", "Envie um arquivo de vídeo (MP4 ou WebM) para o Reel.");
      return;
    }
    if (editing.kind === "photo" && !editing.imageUrl?.trim() && !editing.photoId) {
      showMessage("err", "Envie uma imagem (JPG, PNG ou WebP) para a Galeria.");
      return;
    }

    setSaving(true);
    try {
      const next = await saveAdvertiser(editing, reels.length + photos.length);
      setReels(next.reels);
      setPhotos(next.photos);
      onCatalogUpdated({
        reels: next.reels.filter((r) => r.isActive !== false),
        photos: next.photos.filter((p) => p.isActive !== false),
      });
      setEditing(null);
      showMessage("ok", "Alterações salvas na nuvem e atualizadas na página inicial.");
    } catch (err) {
      if (err instanceof CloudAuthError) {
        await handleAuthExpired(err.message);
      } else {
        showMessage("err", err instanceof Error ? err.message : "Erro ao salvar na nuvem.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (kind: AdvertiserKind, item: ReelItem | PhotoItem) => {
    if (deletingId) return;
    setDeletingId(item.id);
    try {
      const next = await deleteAdvertiser(item, kind);
      setReels(next.reels);
      setPhotos(next.photos);
      onCatalogUpdated({
        reels: next.reels.filter((r) => r.isActive !== false),
        photos: next.photos.filter((p) => p.isActive !== false),
      });
      setConfirmDeleteId(null);
      showMessage("ok", "Item removido da nuvem e da página inicial.");
    } catch (err) {
      if (err instanceof CloudAuthError) {
        await handleAuthExpired(err.message);
      } else {
        showMessage("err", err instanceof Error ? err.message : "Erro ao remover da nuvem.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-beige-down fixed inset-0 z-[90] grid place-items-center">
        <p className="font-label text-xs tracking-widest text-ink-soft uppercase">Carregando...</p>
      </div>
    );
  }

  if (!isSupabaseConfigured || !session) {
    return (
      <LoginScreen
        initialError={authError}
        onSuccess={handleLoginSuccess}
        onClose={onClose}
      />
    );
  }

  const editingPhotoPreview = editing
    ? sanitizeMediaUrl(editing.imageUrl) ||
      (editing.photoId
        ? `https://images.pexels.com/photos/${editing.photoId}/pexels-photo-${editing.photoId}.jpeg?auto=compress&cs=tinysrgb&w=640`
        : "")
    : "";

  return (
    <div className="bg-beige-down fixed inset-0 z-[90] flex flex-col overflow-hidden">
      {/* Barra superior do Admin */}
      <header className="border-b border-sand-200 bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <ShieldIcon className="size-5 shrink-0 text-terra-600" />
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold leading-tight text-ink">
                Painel Administrativo
              </h1>
              <p className="truncate text-[0.7rem] text-ink-soft">
                Guiar Lazer e Negócios · {session.user.email || "Conectado"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-sand-200 px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-sand-100 hover:text-ink"
            >
              Ver página inicial
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Sair"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sand-200 px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <LogOutIcon className="size-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo rolável */}
      <div className="flex-1 overflow-y-auto pb-16">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
          {feedback && (
            <div
              role="status"
              className={cn(
                "mb-5 rounded-2xl border px-4 py-3 text-sm font-medium",
                feedback.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              )}
            >
              {feedback.text}
            </div>
          )}

          {/* Resumo */}
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-3xl border border-sand-200 bg-white p-5">
              <p className="font-label text-[0.7rem] font-semibold tracking-wider text-ink-soft uppercase">
                Total de anunciantes
              </p>
              <p className="mt-1 font-display text-3xl font-semibold text-ink">
                {reels.length + photos.length}
              </p>
            </div>
            <div className="rounded-3xl border border-sand-200 bg-white p-5">
              <p className="font-label text-[0.7rem] font-semibold tracking-wider text-ink-soft uppercase">
                Vídeos (Reels)
              </p>
              <p className="mt-1 font-display text-3xl font-semibold text-terra-600">
                {reels.length}
              </p>
            </div>
            <div className="rounded-3xl border border-sand-200 bg-white p-5">
              <p className="font-label text-[0.7rem] font-semibold tracking-wider text-ink-soft uppercase">
                Imagens (Galeria)
              </p>
              <p className="mt-1 font-display text-3xl font-semibold text-terra-600">
                {photos.length}
              </p>
            </div>
          </div>

          {/* Abas e Ações */}
          <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: "Anunciantes", Icon: UsersIcon },
                  { id: "reels", label: "Vídeos (Reels)", Icon: VideoIcon },
                  { id: "photos", label: "Imagens (Galeria)", Icon: ImageIcon },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 font-label text-xs font-semibold transition-all",
                    tab === id
                      ? "bg-terra text-white shadow-[0_8px_18px_-8px_rgba(166,74,40,0.65)]"
                      : "border border-sand-200 bg-white text-ink-soft hover:border-terra-300 hover:text-terra-700"
                  )}
                >
                  <Icon className="size-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setEditing(emptyForm(tab === "photos" ? "photo" : "reel"))}
              className="bg-terra inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-sm"
            >
              <PlusIcon className="size-4" />
              <span>
                {tab === "photos"
                  ? "Nova imagem"
                  : tab === "reels"
                    ? "Novo vídeo"
                    : "Novo anunciante"}
              </span>
            </button>
          </div>

          {/* Busca + Filtro por categoria */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome, categoria ou descrição..."
                className="w-full rounded-full border border-sand-200 bg-white py-2.5 pr-4 pl-10 text-sm text-ink outline-none focus:border-terra-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filtrar por categoria"
              className="rounded-full border border-sand-200 bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-terra-500"
            >
              <option value="Todas">Todas as categorias</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Lista de itens */}
          {loading ? (
            <div className="py-16 text-center text-sm text-ink-soft">
              Carregando anunciantes da nuvem...
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="rounded-3xl border border-sand-200 bg-white p-12 text-center">
              <p className="text-sm text-ink-soft">
                Nenhum registro encontrado com esses filtros.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map(({ kind, item }) => {
                const thumb =
                  kind === "reel"
                    ? sanitizeMediaUrl((item as ReelItem).poster) || "/og-image.jpg"
                    : getPhotoPreview(item as PhotoItem);
                const hidden = item.isActive === false;

                return (
                  <article
                    key={`${kind}-${item.id}`}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-[24px] border bg-white shadow-xs transition-shadow hover:shadow-md",
                      hidden ? "border-sand-300/80 opacity-75" : "border-sand-200"
                    )}
                  >
                    <div className="relative aspect-[16/10] bg-sand-100">
                      <img
                        src={thumb}
                        alt={item.name}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 font-label text-[0.65rem] font-semibold tracking-wider text-terra-700 uppercase">
                        {kind === "reel" ? "Reel / Vídeo" : "Galeria / Imagem"}
                      </span>
                      {hidden && (
                        <span className="absolute top-3 right-3 rounded-full bg-ink/80 px-2.5 py-1 font-label text-[0.65rem] font-semibold text-white">
                          Oculto
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <p className="font-label text-[0.68rem] font-semibold tracking-wide text-terra-600 uppercase">
                        {item.category}
                      </p>
                      <h2 className="mt-0.5 font-display text-xl font-semibold text-ink">
                        {item.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                        {item.tagline}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => openEdit(kind, item)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sand-200 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-terra-300 hover:text-terra-700"
                        >
                          <EditIcon className="size-3.5" />
                          <span>Editar</span>
                        </button>

                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => handleDelete(kind, item)}
                              className="cursor-pointer rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                              {deletingId === item.id ? "Removendo..." : "Confirmar"}
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded-full border border-sand-200 px-2.5 py-1.5 text-xs text-ink-soft disabled:opacity-60"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Remover ${item.name}`}
                            className="grid size-8 cursor-pointer place-items-center rounded-full text-ink-soft transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <TrashIcon className="size-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal de criação / edição com Upload direto */}
      {editing && (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] bg-white p-6 shadow-2xl sm:rounded-[28px] sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 border-b border-sand-200 pb-4">
              <h2 className="font-display text-2xl font-semibold text-ink">
                {editing.id ? "Editar anunciante" : "Novo anunciante"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Fechar formulário"
                className="grid size-9 cursor-pointer place-items-center rounded-full text-ink-soft hover:bg-sand-100"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <span className="mb-1.5 block font-label text-xs font-semibold text-ink">
                  Tipo de mídia
                </span>
                <div className="flex gap-2">
                  {(
                    [
                      { id: "reel", label: "Reel (Vídeo)" },
                      { id: "photo", label: "Galeria (Imagem)" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEditing({ ...editing, kind: opt.id })}
                      className={cn(
                        "cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-all",
                        editing.kind === opt.id
                          ? "bg-terra text-white"
                          : "border border-sand-200 bg-sand-50 text-ink-soft"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-label text-xs font-semibold text-ink">
                  Nome da empresa *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Ex.: Café da Esquina"
                  className="w-full rounded-2xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-terra-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-label text-xs font-semibold text-ink">
                  Categoria *
                </label>
                <input
                  type="text"
                  required
                  maxLength={48}
                  list="guiar-categories"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  placeholder="Ex.: Cafeteria & brunch"
                  className="w-full rounded-2xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-terra-500"
                />
                <datalist id="guiar-categories">
                  {categories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block font-label text-xs font-semibold text-ink">
                  Frase curta (tagline) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={editing.tagline}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                  placeholder="Ex.: Doces artesanais feitos todo dia."
                  className="w-full rounded-2xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-terra-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-label text-xs font-semibold text-ink">
                  WhatsApp (DDI + DDD + número)
                </label>
                <input
                  type="tel"
                  maxLength={20}
                  value={editing.whatsapp}
                  onChange={(e) => setEditing({ ...editing, whatsapp: e.target.value })}
                  placeholder="5512999999999"
                  className="w-full rounded-2xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-terra-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-label text-xs font-semibold text-ink">
                  Instagram (@ ou usuário)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={editing.instagram}
                  onChange={(e) => setEditing({ ...editing, instagram: e.target.value })}
                  placeholder="guia_lazer_negocios"
                  className="w-full rounded-2xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-terra-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block font-label text-xs font-semibold text-ink">
                  Endereço completo (para rota no Google Maps)
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={editing.address}
                  onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                  placeholder="Rua, número, cidade"
                  className="w-full rounded-2xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-terra-500"
                />
              </div>

              {editing.kind === "reel" ? (
                <>
                  <div className="sm:col-span-2">
                    <UploadDropzone
                      label="Upload de vídeo"
                      helperText="Formatos MP4 ou WebM · Máximo 50 MB"
                      accept="video/mp4,video/webm"
                      kind="video"
                      required
                      aspectClass="aspect-[16/10]"
                      previewUrl={sanitizeMediaUrl(editing.video)}
                      uploading={uploadingField === "video"}
                      onSelectFile={(file) => handleUpload("video", file)}
                      onClear={() => setEditing({ ...editing, video: "" })}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <UploadDropzone
                      label="Upload da capa do vídeo (opcional)"
                      helperText="Formatos JPG, PNG ou WebP · Máximo 10 MB"
                      accept="image/jpeg,image/png,image/webp"
                      kind="image"
                      aspectClass="aspect-[16/9]"
                      previewUrl={sanitizeMediaUrl(editing.poster)}
                      uploading={uploadingField === "poster"}
                      onSelectFile={(file) => handleUpload("poster", file)}
                      onClear={() => setEditing({ ...editing, poster: "" })}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="sm:col-span-2">
                    <UploadDropzone
                      label="Upload de imagem"
                      helperText="Formatos JPG, PNG ou WebP · Máximo 10 MB"
                      accept="image/jpeg,image/png,image/webp"
                      kind="image"
                      required
                      aspectClass="aspect-[16/10]"
                      previewUrl={editingPhotoPreview}
                      uploading={uploadingField === "imageUrl"}
                      onSelectFile={(file) => handleUpload("imageUrl", file)}
                      onClear={() =>
                        setEditing({ ...editing, imageUrl: "", photoId: undefined })
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block font-label text-xs font-semibold text-ink">
                      Proporção do card
                    </label>
                    <select
                      value={editing.ratio || "4 / 5"}
                      onChange={(e) => setEditing({ ...editing, ratio: e.target.value })}
                      className="w-full rounded-2xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-terra-500"
                    >
                      <option value="4 / 5">Retrato (4 / 5)</option>
                      <option value="3 / 4">Alto (3 / 4)</option>
                      <option value="1 / 1">Quadrado (1 / 1)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-label text-xs font-semibold text-ink">
                      Texto alternativo (acessibilidade)
                    </label>
                    <input
                      type="text"
                      value={editing.alt || ""}
                      onChange={(e) => setEditing({ ...editing, alt: e.target.value })}
                      placeholder="Descrição curta da foto"
                      className="w-full rounded-2xl border border-sand-200 bg-sand-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-terra-500"
                    />
                  </div>
                </>
              )}

              <label className="flex cursor-pointer items-center gap-2.5 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={editing.isActive !== false}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="size-4 accent-terra-600"
                />
                <span className="text-sm text-ink">Visível na página pública</span>
              </label>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-sand-200 pt-5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-full border border-sand-200 px-5 py-2.5 text-sm font-semibold text-ink-soft hover:bg-sand-100"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving || Boolean(uploadingField)}
                className="bg-terra cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(166,74,40,0.7)] disabled:opacity-60"
              >
                {saving
                  ? "Salvando na nuvem..."
                  : uploadingField
                    ? "Enviando mídia..."
                    : "Salvar alterações"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
