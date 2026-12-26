import { m } from "framer-motion";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** Anima ao entrar em tela (true) ou imediatamente ao montar (false) */
  onScroll?: boolean;
}

/** Entrada suave e cinematográfica: sobe, esmaece e assenta. */
export function Reveal({ children, delay = 0, className, onScroll = true }: Props) {
  const animation = {
    initial: { opacity: 0, y: 36 },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
  };
  return onScroll ? (
    <m.div
      {...animation}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      className={className}
    >
      {children}
    </m.div>
  ) : (
    <m.div {...animation} animate={{ opacity: 1, y: 0 }} className={className}>
      {children}
    </m.div>
  );
}
