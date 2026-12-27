import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { NotFoundView } from "./components/NotFoundView";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { ADMIN_ACCESS_PATH } from "./config/routes";
import { initialPhotos, initialReels, type PhotoItem, type ReelItem } from "./data/businesses";
import { fetchCatalog } from "./lib/advertisersService";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { GallerySection } from "./sections/GallerySection";
import { ReelsSection } from "./sections/ReelsSection";

// Code splitting: carrega o painel administrativo/login somente na rota privada
const AdminPanel = lazy(() =>
  import("./components/AdminPanel").then((mod) => ({ default: mod.AdminPanel }))
);

type AppRoute = "home" | "admin" | "not-found";

function resolveRoute(): AppRoute {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path === ADMIN_ACCESS_PATH) {
    return "admin";
  }
  if (path === "/" || path === "/index.html") {
    return "home";
  }
  return "not-found";
}

export default function App() {
  const [reels, setReels] = useState<ReelItem[]>(isSupabaseConfigured ? [] : initialReels);
  const [photos, setPhotos] = useState<PhotoItem[]>(isSupabaseConfigured ? [] : initialPhotos);
  const [loadError, setLoadError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [route, setRoute] = useState<AppRoute>(resolveRoute);

  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshFromCloud = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const catalog = await fetchCatalog();
      if (!mountedRef.current) return;
      if (catalog.error) {
        setLoadError(catalog.error);
      } else {
        setLoadError("");
        setReels(catalog.reels);
        setPhotos(catalog.photos);
      }
    } catch {
      if (mountedRef.current) {
        setLoadError("Não foi possível atualizar os anunciantes agora.");
      }
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshFromCloud();
  }, [refreshFromCloud]);

  // Atualização em tempo real com debounce para evitar excesso de requisições
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let debounceTimer: number | undefined;
    const channel = supabase
      .channel("public-advertisers-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "advertisers" },
        () => {
          window.clearTimeout(debounceTimer);
          debounceTimer = window.setTimeout(() => {
            refreshFromCloud();
          }, 300);
        }
      )
      .subscribe();

    return () => {
      window.clearTimeout(debounceTimer);
      supabase?.removeChannel(channel);
    };
  }, [refreshFromCloud]);

  useEffect(() => {
    const syncRoute = () => setRoute(resolveRoute());
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  const goHome = useCallback(() => {
    if (window.location.pathname !== "/") {
      window.history.pushState({}, "", "/");
    }
    setRoute("home");
    refreshFromCloud();
  }, [refreshFromCloud]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const item of reels) if (item.category.trim()) unique.add(item.category.trim());
    for (const item of photos) if (item.category.trim()) unique.add(item.category.trim());
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [reels, photos]);

  // Se a categoria selecionada deixar de existir após uma edição no admin, volta para Todas
  useEffect(() => {
    if (selectedCategory !== "Todas" && !categories.includes(selectedCategory)) {
      setSelectedCategory("Todas");
    }
  }, [categories, selectedCategory]);

  const filteredReels = useMemo(
    () =>
      selectedCategory === "Todas"
        ? reels
        : reels.filter((r) => r.category === selectedCategory),
    [reels, selectedCategory]
  );

  const filteredPhotos = useMemo(
    () =>
      selectedCategory === "Todas"
        ? photos
        : photos.filter((p) => p.category === selectedCategory),
    [photos, selectedCategory]
  );

  if (route === "admin") {
    return (
      <Suspense
        fallback={
          <div className="bg-beige-down fixed inset-0 z-[90] grid place-items-center">
            <p className="font-label text-xs tracking-widest text-ink-soft uppercase">
              Carregando...
            </p>
          </div>
        }
      >
        <AdminPanel
          onClose={goHome}
          onCatalogUpdated={(next) => {
            setReels(next.reels);
            setPhotos(next.photos);
            setLoadError("");
          }}
        />
      </Suspense>
    );
  }

  if (route === "not-found") {
    return (
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <Header />
          <NotFoundView onGoHome={goHome} />
          <Footer />
        </MotionConfig>
      </LazyMotion>
    );
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Header />
        <main id="conteudo-principal">
          {loadError && (
            <div role="alert" className="mx-auto mt-20 max-w-xl px-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
                <span>{loadError}</span>
                <button
                  type="button"
                  onClick={() => refreshFromCloud()}
                  className="cursor-pointer rounded-full bg-amber-900 px-3 py-1 font-semibold text-white hover:bg-amber-950"
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          )}

          <ReelsSection
            reels={filteredReels}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            totalCount={reels.length + photos.length}
            filteredCount={filteredReels.length + filteredPhotos.length}
            isLoading={isLoading}
          />
          <GallerySection
            photos={filteredPhotos}
            selectedCategory={selectedCategory}
            onResetFilter={() => setSelectedCategory("Todas")}
          />
        </main>
        <Footer />
        <OfflineIndicator />
      </MotionConfig>
    </LazyMotion>
  );
}
