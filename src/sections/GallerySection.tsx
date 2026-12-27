import { GalleryCard } from "../components/GalleryCard";
import { Reveal } from "../components/Reveal";
import type { PhotoItem } from "../data/businesses";

interface Props {
  photos: PhotoItem[];
  selectedCategory: string;
  onResetFilter: () => void;
}

export function GallerySection({ photos, selectedCategory, onResetFilter }: Props) {
  return (
    <section
      id="galeria"
      aria-labelledby="galeria-title"
      className="bg-beige-up relative scroll-mt-14 overflow-hidden py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[28rem] w-[60rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(207,108,69,0.22)_0%,rgba(207,108,69,0)_65%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <header className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
          <Reveal>
            <p className="font-label text-xs font-semibold tracking-[0.3em] text-terra-600 uppercase">
              Galeria
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2
              id="galeria-title"
              className="mt-4 font-display text-4xl leading-tight font-medium tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Vitrines que merecem <span className="text-terra italic">ser visitadas</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-5 text-base leading-relaxed text-ink-soft sm:text-lg">
              Uma seleção de espaços e serviços próximo de você. Toque nos ícones para
              conversar, seguir ou chegar até lá.
            </p>
          </Reveal>
        </header>

        {photos.length > 0 ? (
          <div className="columns-1 gap-4 sm:columns-2 sm:gap-6 lg:columns-3">
            {photos.map((photo, index) => (
              <GalleryCard key={photo.id} photo={photo} index={index} />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-md rounded-3xl border border-sand-200 bg-white/80 p-8 text-center">
            <p className="text-sm text-ink-soft">
              Nenhuma imagem cadastrada em{" "}
              <strong className="text-ink">{selectedCategory}</strong> ainda.
            </p>
            <button
              type="button"
              onClick={onResetFilter}
              className="bg-terra mt-4 cursor-pointer rounded-full px-5 py-2 text-xs font-semibold text-white"
            >
              Mostrar todas as categorias
            </button>
          </div>
        )}

        <Reveal className="mt-14 text-center sm:mt-20">
          <p className="font-hand text-2xl text-terra-600 sm:text-3xl">
            Seu negócio pode estar aqui
          </p>
        </Reveal>
      </div>
    </section>
  );
}
