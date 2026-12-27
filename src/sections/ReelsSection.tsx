import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import { CategoryFilter } from "../components/CategoryFilter";
import { ArrowIcon, WhatsAppIcon } from "../components/Icons";
import { ReelsMarquee } from "../components/ReelsMarquee";
import { Reveal } from "../components/Reveal";
import { magazine, type ReelItem } from "../data/businesses";
import { whatsappUrl } from "../utils/links";

const ease = [0.22, 1, 0.36, 1] as const;

const titleLines = ["Pequenos negócios,", "grandes histórias."];

interface Props {
  reels: ReelItem[];
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  totalCount: number;
  filteredCount: number;
  isLoading?: boolean;
}

export function ReelsSection({
  reels,
  categories,
  selectedCategory,
  onSelectCategory,
  totalCount,
  filteredCount,
  isLoading = false,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const glowY2 = useTransform(scrollYProgress, [0, 1], [0, -90]);

  return (
    <section
      id="reels"
      ref={ref}
      aria-labelledby="reels-title"
      className="bg-beige-down relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24"
    >
      {/* Luzes ambientes com parallax */}
      <m.div
        aria-hidden="true"
        style={{ y: glowY }}
        className="pointer-events-none absolute -top-24 -right-32 size-[34rem] rounded-full bg-[radial-gradient(circle,rgba(229,143,105,0.32)_0%,rgba(229,143,105,0)_68%)]"
      />
      <m.div
        aria-hidden="true"
        style={{ y: glowY2 }}
        className="pointer-events-none absolute top-40 -left-40 size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(223,199,166,0.55)_0%,rgba(223,199,166,0)_68%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 text-center sm:px-8">
        <Reveal onScroll={false} delay={0.1}>
          <p className="font-label text-xs font-semibold tracking-[0.3em] text-terra-600 uppercase">
            Guiar Lazer e Negócios · Revista digital
          </p>
        </Reveal>

        <h1
          id="reels-title"
          className="mx-auto mt-6 max-w-4xl font-display text-[2.6rem] leading-[1.04] font-medium tracking-tight text-balance sm:text-6xl lg:text-7xl"
        >
          {titleLines.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.12em]">
              <m.span
                className={`block ${i === 1 ? "text-terra italic" : ""}`}
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease, delay: 0.25 + i * 0.15 }}
              >
                {line}
              </m.span>
            </span>
          ))}
        </h1>

        <Reveal onScroll={false} delay={0.75}>
          <p className="font-hand mt-4 -rotate-1 text-2xl text-terra-600 sm:text-3xl">
            o que há de melhor próximo de você
          </p>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Conheça lojas, cafés e serviços próximo de você em vídeos curtos. Fale direto
            pelo WhatsApp, siga no Instagram ou trace a rota no mapa.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <m.a
              href={whatsappUrl(magazine.whatsapp, magazine.message)}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              className="bg-terra inline-flex min-h-12 items-center gap-2 rounded-full px-7 text-[0.95rem] font-semibold text-white shadow-[0_12px_30px_-10px_rgba(166,74,40,0.7)]"
            >
              <WhatsAppIcon className="size-5" />
              Anunciar meu negócio
            </m.a>
            <m.a
              href="#galeria"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-terra-600/25 bg-white/70 px-7 text-[0.95rem] font-semibold text-terra-700"
            >
              Ver galeria
              <ArrowIcon className="size-4" />
            </m.a>
          </div>
        </Reveal>
      </div>

      {/* Filtro por categoria */}
      <Reveal onScroll={false} delay={0.85} className="relative mt-10 sm:mt-14">
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={onSelectCategory}
          totalCount={totalCount}
          filteredCount={filteredCount}
        />
      </Reveal>

      <m.div
        className="relative mt-6 sm:mt-8"
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease, delay: 0.9 }}
      >
        {isLoading ? (
          <div className="mx-auto max-w-md px-5 py-12 text-center">
            <p className="font-label text-xs tracking-widest text-ink-soft uppercase">
              Carregando vitrines...
            </p>
          </div>
        ) : reels.length > 0 ? (
          <>
            <ReelsMarquee items={reels} />
            {reels.length > 2 && (
              <p className="mt-2 text-center font-label text-[0.7rem] tracking-[0.25em] text-ink-soft/80 uppercase">
                Arraste para explorar
              </p>
            )}
          </>
        ) : (
          <div className="mx-auto max-w-md px-5 py-10 text-center">
            <p className="text-sm text-ink-soft">
              Nenhum reel encontrado em <strong className="text-ink">{selectedCategory}</strong>.
              Confira as vitrines em imagem logo abaixo.
            </p>
            <a
              href="#galeria"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-terra-600/25 bg-white px-5 py-2 text-xs font-semibold text-terra-700 transition-colors hover:bg-sand-50"
            >
              Ir para a galeria
              <ArrowIcon className="size-3.5" />
            </a>
          </div>
        )}
      </m.div>
    </section>
  );
}
