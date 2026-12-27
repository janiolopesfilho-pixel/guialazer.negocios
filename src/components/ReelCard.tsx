import { useEffect, useRef, useState } from "react";
import { m, useInView } from "framer-motion";
import type { ReelItem } from "../data/businesses";
import { sanitizeMediaUrl } from "../utils/links";
import { ContactActions } from "./ContactActions";
import { VolumeIcon } from "./Icons";

interface Props {
  reel: ReelItem;
  /** Cópia visual do carrossel infinito (oculta de leitores de tela) */
  decorative?: boolean;
}

export function ReelCard({ reel, decorative = false }: Props) {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const safeVideo = sanitizeMediaUrl(reel.video);
  const safePoster = sanitizeMediaUrl(reel.poster);

  // Só baixa o vídeo quando está perto da tela; só toca enquanto visível.
  const isNear = useInView(cardRef, { margin: "0px 300px 0px 300px", once: true });
  const isVisible = useInView(cardRef, { margin: "0px" });

  useEffect(() => {
    setVideoFailed(false);
  }, [safeVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isNear || !safeVideo || videoFailed) return;

    const syncPlayback = () => {
      if (document.hidden || !isVisible) {
        video.pause();
      } else {
        video.play().catch(() => {
          /* Autoplay bloqueado (ex.: modo de baixa energia no iOS): mantém o poster */
        });
      }
    };

    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, [isNear, isVisible, safeVideo, videoFailed]);

  useEffect(() => {
    if (!isVisible && !muted) setMuted(true);
  }, [isVisible, muted]);

  return (
    <m.article
      ref={cardRef}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className="clip-safe relative aspect-[9/16] w-[15.5rem] shrink-0 overflow-hidden rounded-[28px] bg-sand-200 shadow-[0_20px_45px_-18px_rgba(120,60,30,0.45)] sm:w-[17rem] lg:w-[18.5rem]"
    >
      {videoFailed || !safeVideo ? (
        <img
          src={safePoster || "/og-image.jpg"}
          alt={reel.name}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <video
          ref={videoRef}
          className="absolute inset-0 size-full object-cover"
          src={isNear ? safeVideo : undefined}
          poster={safePoster || undefined}
          muted={muted}
          loop
          playsInline
          preload={isNear ? "metadata" : "none"}
          disablePictureInPicture
          disableRemotePlayback
          onError={() => setVideoFailed(true)}
          aria-label={`Vídeo de ${reel.name}`}
          tabIndex={-1}
        />
      )}

      {/* Película cinematográfica para legibilidade */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(40,18,8,0.35)_0%,rgba(40,18,8,0)_22%,rgba(40,18,8,0)_48%,rgba(40,18,8,0.88)_100%)]" />

      <div className="absolute inset-x-4 top-4 flex items-start justify-between">
        <span className="rounded-full bg-white/90 px-3 py-1 font-label text-[0.68rem] font-semibold tracking-[0.14em] text-terra-700 uppercase">
          {reel.category}
        </span>
        {!videoFailed && safeVideo && (
          <button
            type="button"
            onClick={() => setMuted((v) => !v)}
            aria-pressed={!muted}
            aria-label={muted ? `Ativar som de ${reel.name}` : `Silenciar ${reel.name}`}
            tabIndex={decorative ? -1 : undefined}
            className="grid size-9 cursor-pointer place-items-center rounded-full bg-black/35 text-white transition-colors hover:bg-black/55 [-webkit-backdrop-filter:blur(8px)] backdrop-blur-sm"
          >
            <VolumeIcon muted={muted} className="size-[18px]" />
          </button>
        )}
      </div>

      <div className="absolute inset-x-4 bottom-4 text-white">
        <h3 className="font-display text-2xl leading-tight font-semibold">{reel.name}</h3>
        <p className="mt-1 mb-4 text-[0.82rem] leading-snug text-white/90">{reel.tagline}</p>
        <ContactActions business={reel} decorative={decorative} />
      </div>
    </m.article>
  );
}
