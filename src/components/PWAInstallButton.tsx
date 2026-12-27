import { useEffect, useState } from "react";
import { usePWAInstall } from "../hooks/usePWAInstall";
import { cn } from "../utils/cn";
import { CloseIcon, DownloadIcon, ShareIcon } from "./Icons";

interface Props {
  variant?: "header" | "footer";
  className?: string;
}

export function PWAInstallButton({ variant = "header", className }: Props) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowIOSGuide(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showIOSGuide]);

  // Se o app já estiver instalado / aberto em modo standalone, oculta o botão
  if (isInstalled) {
    return null;
  }

  // Exibe quando o navegador suportar beforeinstallprompt (Android/Windows/Desktop)
  // ou quando estiver no iOS (onde a instalação é feita pelo Safari)
  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full font-label font-semibold transition-all cursor-pointer",
          variant === "header"
            ? "border border-terra-600/25 bg-sand-50/90 px-3 py-1.5 text-[0.72rem] tracking-wide text-terra-700 hover:bg-terra-100/70"
            : "border border-terra-600/25 bg-white px-5 py-2.5 text-sm text-terra-700 shadow-sm hover:border-terra-600/45 hover:bg-sand-50",
          className
        )}
      >
        <DownloadIcon className={variant === "header" ? "size-3.5" : "size-4"} />
        <span>{variant === "header" ? "Instalar" : "Instalar aplicativo"}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-[28px] border border-sand-200 bg-white p-6 text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/apple-touch-icon.png"
                  alt="Guiar Lazer e Negócios"
                  className="size-12 rounded-2xl border border-sand-200 object-cover"
                />
                <div>
                  <h3
                    id="ios-install-title"
                    className="font-display text-lg font-semibold leading-tight text-ink"
                  >
                    Instalar no iPhone / iPad
                  </h3>
                  <p className="text-xs text-ink-soft">Guiar Lazer e Negócios</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Fechar instruções"
                className="grid size-8 place-items-center rounded-full text-ink-soft transition-colors hover:bg-sand-100 hover:text-ink"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm leading-relaxed text-ink-soft">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-terra-100 font-label text-xs font-semibold text-terra-700">
                  1
                </span>
                <span>
                  No <strong className="font-semibold text-ink">Safari</strong>, toque no botão{" "}
                  <strong className="inline-flex items-center gap-1 font-semibold text-ink">
                    Compartilhar <ShareIcon className="inline size-3.5 text-terra-600" />
                  </strong>{" "}
                  na barra do navegador.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-terra-100 font-label text-xs font-semibold text-terra-700">
                  2
                </span>
                <span>
                  Role para baixo e toque em{" "}
                  <strong className="font-semibold text-ink">Adicionar à Tela de Início</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-terra-100 font-label text-xs font-semibold text-terra-700">
                  3
                </span>
                <span>
                  Confirme tocando em <strong className="font-semibold text-ink">Adicionar</strong>{" "}
                  para abrir como aplicativo.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="bg-terra mt-6 w-full rounded-full py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(166,74,40,0.65)] transition-opacity hover:opacity-95"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
