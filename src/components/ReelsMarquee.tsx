import { useEffect, useRef } from "react";
import {
  m,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import type { ReelItem } from "../data/businesses";
import { ReelCard } from "./ReelCard";

interface Props {
  items: ReelItem[];
}

/** Velocidade automática (px/s) */
const SPEED = 38;
/** Quantidade de cópias do conjunto para garantir loop sem "buracos" */
const COPIES = [0, 1, 2];
/** Mínimo de movimento (px) para considerar um arraste (e não um toque) */
const DRAG_THRESHOLD = 6;

/** Mantém o valor dentro de (-width, 0] para criar o loop infinito */
const wrap = (value: number, width: number) => ((value % width) - width) % width;

export function ReelsMarquee({ items }: Props) {
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLUListElement>(null);
  const setWidth = useRef(0);
  const x = useMotionValue(0);
  const onScreen = useRef(true);
  const inView = useInView(containerRef, { margin: "200px 0px 200px 0px" });

  const s = useRef({
    down: false,
    dragging: false,
    moved: false,
    paused: false,
    startX: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
  });

  useEffect(() => {
    onScreen.current = inView;
  }, [inView]);

  // Mede a largura de um conjunto de cards
  useEffect(() => {
    const el = setRef.current;
    if (!el) return;
    const measure = () => {
      setWidth.current = el.offsetWidth;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  // Loop de animação: movimento automático + inércia após arrastar
  useAnimationFrame((_, delta) => {
    const width = setWidth.current;
    const st = s.current;
    if (!width || !onScreen.current || st.dragging || document.hidden) return;

    const dt = Math.min(delta, 50) / 1000;
    let next = x.get();

    if (Math.abs(st.velocity) > 1) {
      next += st.velocity * dt;
      st.velocity *= Math.pow(0.06, dt); // desaceleração suave
    } else {
      st.velocity = 0;
    }
    if (!reduceMotion && !st.paused) next -= SPEED * dt;

    x.set(wrap(next, width));
  });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const st = s.current;
    st.down = true;
    st.dragging = false;
    st.moved = false;
    st.startX = st.lastX = e.clientX;
    st.lastT = e.timeStamp;
    st.velocity = 0;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st.down) return;

    if (!st.dragging) {
      if (Math.abs(e.clientX - st.startX) < DRAG_THRESHOLD) return;
      st.dragging = true;
      st.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    const dx = e.clientX - st.lastX;
    const dt = Math.max(e.timeStamp - st.lastT, 1) / 1000;
    st.velocity = Math.max(-2800, Math.min(2800, st.velocity * 0.7 + (dx / dt) * 0.3));
    st.lastX = e.clientX;
    st.lastT = e.timeStamp;

    if (setWidth.current) x.set(wrap(x.get() + dx, setWidth.current));
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st.down) return;
    st.down = false;
    if (st.dragging && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    // Parou antes de soltar? Sem inércia.
    if (e.timeStamp - st.lastT > 90) st.velocity = 0;
    st.dragging = false;
  };

  // Impede que um arraste dispare cliques nos links dos cards
  const onClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (s.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      s.current.moved = false;
    }
  };

  if (items.length <= 2) {
    return (
      <div
        role="region"
        aria-label="Reels de pequenos negócios"
        className="mx-auto flex max-w-7xl flex-wrap justify-center gap-4 px-5 py-6 sm:gap-6 sm:px-8"
      >
        {items.map((reel) => (
          <ReelCard key={reel.id} reel={reel} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="marquee-mask marquee-surface overflow-hidden py-6"
      role="region"
      aria-roledescription="carrossel"
      aria-label="Reels de pequenos negócios"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={onClickCapture}
      onDragStart={(e) => e.preventDefault()}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") s.current.paused = true;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") s.current.paused = false;
      }}
      onFocus={() => (s.current.paused = true)}
      onBlur={() => (s.current.paused = false)}
    >
      <m.div
        style={{ x, willChange: "transform" }}
        className="flex w-max transform-gpu"
      >
        {COPIES.map((copy) => (
          <ul
            key={copy}
            ref={copy === 0 ? setRef : undefined}
            className="flex shrink-0 gap-4 pr-4 sm:gap-6 sm:pr-6"
            aria-hidden={copy > 0 || undefined}
          >
            {items.map((reel) => (
              <li key={reel.id} className="shrink-0">
                <ReelCard reel={reel} decorative={copy > 0} />
              </li>
            ))}
          </ul>
        ))}
      </m.div>
    </div>
  );
}
