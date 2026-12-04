"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";

export type HeroSlide = {
  overline: string;
  title: string;
  titleEm: string;
  text: string;
  primary: [string, string];
  secondary: [string, string];
  image: string;
  alt: string;
};

const AUTOPLAY_MS = 7000;

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedMotion = () => window.matchMedia(REDUCED).matches;

/**
 * Carrousel de la bannière d'accueil : flèches, puces, défilement automatique (bouton pause, arrêt au survol
 * et au focus, désactivé si « réduire les animations »), balayage tactile. Seule la 1re diapositive porte le h1.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const playing = userPlaying ?? !reducedMotion;
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (!playing || hovered || count < 2) return;
    const t = setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, playing, hovered, count, go]);

  return (
    <section
      aria-roledescription="carrousel"
      aria-label="À la une"
      className="relative overflow-hidden rounded-xl bg-hero text-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
        {slides.map((s, i) => {
          const active = i === index;
          const Title = i === 0 ? "h1" : "h2";
          return (
            <div
              key={s.title}
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${i + 1} sur ${count}`}
              aria-hidden={!active}
              inert={!active}
              className={`relative grid min-h-[520px] transition-opacity duration-700 motion-reduce:transition-none md:min-h-[440px] md:grid-cols-2 xl:min-h-[480px] ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <div className="absolute inset-0 md:static md:order-2 md:col-start-2 md:row-start-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt={s.alt}
                  className="size-full object-cover md:absolute md:inset-y-0 md:right-0 md:w-[60%]"
                  fetchPriority={i === 0 ? "high" : undefined}
                  loading={i === 0 ? "eager" : "lazy"}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-hero via-hero/80 to-hero/10 md:bg-gradient-to-r md:from-hero md:via-hero/60 md:to-transparent md:[inset-inline-start:40%]" aria-hidden="true" />
              </div>
              <div className="relative z-10 flex flex-col justify-end gap-4 p-6 pb-16 md:col-start-1 md:row-start-1 md:justify-center md:p-12 md:pb-12 xl:p-14">
                <p className="text-xs font-semibold tracking-[0.18em] text-gold-400 uppercase">{s.overline}</p>
                <Title className="text-[34px] leading-[1.08] font-semibold md:text-[44px] xl:text-[50px]">
                  {s.title}
                  <br />
                  <em className="text-gold-400">{s.titleEm}</em>
                </Title>
                <p className="max-w-[480px] text-[15px] leading-6 text-white/90">{s.text}</p>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href={s.primary[1]}
                    className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-on-accent hover:brightness-90"
                  >
                    <Icon name="arrow-right" size={16} />
                    {s.primary[0]}
                  </Link>
                  <Link
                    href={s.secondary[1]}
                    className="inline-flex min-h-11 items-center rounded-md bg-white px-4 text-sm font-semibold text-fg hover:bg-white/90"
                  >
                    {s.secondary[0]}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-4 z-20 flex items-center justify-center gap-3 md:start-12 md:justify-start xl:start-14">
          <button type="button" onClick={() => go(index - 1)} aria-label="Diapositive précédente" className="inline-flex size-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25">
            <Icon name="chevron-left" size={18} />
          </button>
          <div className="flex gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => go(i)}
                aria-label={`Aller à la diapositive ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={`h-2 rounded-pill transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/45 hover:bg-white/70"}`}
              />
            ))}
          </div>
          <button type="button" onClick={() => go(index + 1)} aria-label="Diapositive suivante" className="inline-flex size-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25">
            <Icon name="chevron-right" size={18} />
          </button>
          <button
            type="button"
            onClick={() => setUserPlaying(!playing)}
            aria-label={playing ? "Mettre en pause le défilement" : "Reprendre le défilement"}
            className="inline-flex size-9 items-center justify-center rounded-full bg-white/15 text-xs font-bold hover:bg-white/25"
          >
            {playing ? "❚❚" : "▶"}
          </button>
        </div>
      )}
    </section>
  );
}
