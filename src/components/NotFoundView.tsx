import { ArrowIcon } from "./Icons";

interface Props {
  onGoHome: () => void;
}

export function NotFoundView({ onGoHome }: Props) {
  return (
    <main className="bg-beige-down flex min-h-dvh items-center justify-center px-5 py-24 text-center">
      <div className="max-w-md rounded-[32px] border border-sand-200 bg-white/95 p-8 shadow-[0_24px_60px_-24px_rgba(120,60,30,0.3)] backdrop-blur-sm sm:p-10">
        <img
          src="/logo.png"
          alt="Guiar Lazer e Negócios"
          className="mx-auto size-16 rounded-full object-contain"
        />
        <p className="mt-5 font-label text-xs font-semibold tracking-[0.28em] text-terra-600 uppercase">
          Erro 404
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Página não encontrada
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          O endereço acessado não existe ou foi movido. Volte para explorar empresas, lazer e
          serviços próximo de você.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="bg-terra mt-7 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-7 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(166,74,40,0.7)]"
        >
          <span>Voltar para o início</span>
          <ArrowIcon className="size-4" />
        </button>
      </div>
    </main>
  );
}
