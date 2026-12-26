import { m, useScroll, useSpring } from "framer-motion";

const links = [
  { href: "#reels", label: "Reels" },
  { href: "#galeria", label: "Galeria" },
];

export function Header() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-white/70 pt-[env(safe-area-inset-top)] backdrop-blur-xl [-webkit-backdrop-filter:saturate(180%)_blur(20px)]">
      <nav
        aria-label="Principal"
        className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <a href="#reels" className="font-display text-lg font-semibold tracking-tight">
          Vitrine <span className="text-terra italic">Local</span>
        </a>
        <ul className="flex items-center gap-1 sm:gap-2">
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
      </nav>
      <m.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="bg-terra absolute inset-x-0 bottom-[-1px] h-[2px] origin-left"
      />
    </header>
  );
}
