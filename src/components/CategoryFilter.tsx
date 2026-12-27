import { cn } from "../utils/cn";

interface Props {
  categories: string[];
  selected: string;
  onSelect: (category: string) => void;
  totalCount: number;
  filteredCount: number;
  className?: string;
}

export function CategoryFilter({
  categories,
  selected,
  onSelect,
  totalCount,
  filteredCount,
  className,
}: Props) {
  return (
    <div className={cn("mx-auto max-w-5xl px-5 sm:px-8", className)}>
      <div
        role="tablist"
        aria-label="Filtrar anunciantes por categoria"
        className="flex flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-2 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selected === "Todas"}
          onClick={() => onSelect("Todas")}
          className={cn(
            "shrink-0 cursor-pointer rounded-full px-4 py-2 font-label text-xs font-semibold tracking-wide transition-all",
            selected === "Todas"
              ? "bg-terra text-white shadow-[0_8px_20px_-8px_rgba(166,74,40,0.65)]"
              : "border border-sand-300/80 bg-white/75 text-ink-soft hover:border-terra-300 hover:text-terra-700"
          )}
        >
          Todas
        </button>

        {categories.map((category) => {
          const active = selected === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(category)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-4 py-2 font-label text-xs font-semibold tracking-wide transition-all",
                active
                  ? "bg-terra text-white shadow-[0_8px_20px_-8px_rgba(166,74,40,0.65)]"
                  : "border border-sand-300/80 bg-white/75 text-ink-soft hover:border-terra-300 hover:text-terra-700"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {selected !== "Todas" && (
        <p className="mt-2 text-center font-label text-[0.72rem] tracking-wide text-ink-soft">
          Exibindo <strong className="font-semibold text-terra-700">{filteredCount}</strong> de{" "}
          {totalCount} em <strong className="font-semibold text-ink">{selected}</strong>
          {" · "}
          <button
            type="button"
            onClick={() => onSelect("Todas")}
            className="cursor-pointer underline decoration-terra-300 underline-offset-2 transition-colors hover:text-terra-700"
          >
            Limpar filtro
          </button>
        </p>
      )}
    </div>
  );
}
