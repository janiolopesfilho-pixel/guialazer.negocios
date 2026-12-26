import { GalleryCard } from "../components/GalleryCard";
import { Reveal } from "../components/Reveal";
import { photos } from "../data/businesses";

export function GallerySection() {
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
              Uma seleção de espaços e serviços locais. Toque nos ícones para
              conversar, seguir ou chegar até lá.
            </p>
          </Reveal>
        </header>

        <div className="columns-1 gap-4 sm:columns-2 sm:gap-6 lg:columns-3">
          {photos.map((photo, index) => (
            <GalleryCard key={photo.id} photo={photo} index={index} />
          ))}
        </div>

        <Reveal className="mt-14 text-center sm:mt-20">
          <p className="font-hand text-2xl text-terra-600 sm:text-3xl">
            Seu negócio pode estar aqui
          </p>
        </Reveal>
      </div>
    </section>
  );
}
