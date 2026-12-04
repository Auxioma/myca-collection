"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { useDict } from "@/lib/i18n/client";

const NAV_BTN =
  "inline-flex size-11 items-center justify-center rounded-full border border-line-strong/60 text-fg transition-colors duration-200 hover:border-navy-900 hover:bg-navy-900 hover:text-white disabled:pointer-events-none disabled:opacity-30";

/**
 * Rangée défilante accessible (accueil) : défilement natif avec accroche (scroll-snap), utilisable sans JavaScript
 * (glisser, molette, clavier : la liste est focalisable), boutons précédent / suivant en ≥ 768 px,
 * désactivés aux extrémités et masqués si tout tient à l'écran.
 */
export function ProductCarousel({
  label,
  heading,
  children,
}: {
  label: string;
  heading: React.ReactNode;
  children: React.ReactNode;
}) {
  const h = useDict().home;
  const ref = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    setEdges({ start: x <= 2, end: x >= max - 2 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduced ? "auto" : "smooth" });
  };

  const scrollable = !(edges.start && edges.end);

  return (
    <section role="region" aria-label={label} aria-roledescription={h.carousel}>
      <div className="section-head flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        {heading}
        <div className={`hidden gap-2 md:flex ${scrollable ? "" : "md:hidden"}`}>
          <button type="button" className={NAV_BTN} onClick={() => scroll(-1)} disabled={edges.start} aria-label={h.prevProducts.replace("{label}", label)}>
            <Icon name="chevron-left" size={18} />
          </button>
          <button type="button" className={NAV_BTN} onClick={() => scroll(1)} disabled={edges.end} aria-label={h.nextProducts.replace("{label}", label)}>
            <Icon name="chevron-right" size={18} />
          </button>
        </div>
      </div>
      <ul
        ref={ref}
        tabIndex={0}
        aria-label={label}
        className="myca-scroll-row -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 md:-mx-10 md:scroll-px-10 md:gap-5 md:px-10 xl:mx-0 xl:scroll-px-0 xl:px-0"
      >
        {Children.map(children, (child) => (
          <li className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[36%] lg:w-[calc((100%-3*1.25rem)/3.35)]">{child}</li>
        ))}
      </ul>
    </section>
  );
}
