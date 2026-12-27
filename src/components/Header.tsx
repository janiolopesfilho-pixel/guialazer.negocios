import { m, useScroll, useSpring } from "framer-motion";
import { magazine } from "../data/businesses";
import { InstagramIcon } from "./Icons";
import { PWAInstallButton } from "./PWAInstallButton";

const links = [
  { href: "/#reels", label: "Reels" },
  { href: "/#galeria", label: "Galeria" },
];

export function Header() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-[linear-gradient(90deg,rgba(184,224,250,0.82)_0%,rgba(200,240,212,0.82)_50%,rgba(254,240,173,0.82)_100%)] pt-[env(safe-area-inset-top)] backdrop-blur-xl [-webkit-backdrop-filter:saturate(180%)_blur(20px)]">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-terra-600 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Pular para o conteúdo principal
      </a>

      <nav
        aria-label="Principal"
        className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3.5 sm:gap-3 sm:px-8"
      >
        <a
          href="/#reels"
          className="flex min-w-0 items-center gap-2 font-display text-[0.95rem] font-semibold tracking-tight sm:text-lg"
        >
          <img
            src="/logo.png"
            alt="Logo Guiar Lazer e Negócios"
            className="size-8 shrink-0 rounded-full object-contain sm:size-9"
          />
          <span className="truncate">
            Guiar <span className="text-terra italic">Lazer e Negócios</span>
          </span>
        </a>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ul className="hidden items-center gap-1 sm:flex">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="rounded-full px-3 py-2 font-label text-[0.8rem] font-medium tracking-wide text-ink-soft transition-colors hover:text-terra-600"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href={magazine.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram do Guiar Lazer e Negócios"
            title="Instagram @guia_lazer_negocios"
            className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-sand-100 hover:text-terra-600"
          >
            <InstagramIcon className="size-[18px]" />
          </a>

          <PWAInstallButton variant="header" />
        </div>
      </nav>
      <m.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="bg-terra absolute inset-x-0 bottom-[-1px] h-[2px] origin-left"
      />
    </header>
  );
}
