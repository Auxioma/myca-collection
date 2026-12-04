"use client";

import Link from "@/components/i18n/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";
import { useDict } from "@/lib/i18n/client";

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

const pad = (n: number) => String(n).padStart(2, "0");

const ROUND_BTN =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/35 transition-colors duration-200 hover:border-white hover:bg-white hover:text-navy-900";

/**
 * Bannière d'accueil bord à bord : photo, dégradé de lisibilité, texte par-dessus.
 * Les photos disponibles sont de petite définition : en ≥ 1024 px, la photo nette occupe les 62 % de droite et
 * se fond dans un fond d'ambiance (la même photo, floutée) qui couvre toute la largeur ; en mobile, elle remplit tout.
 * Carrousel : flèches, puces, touches ← → sur les commandes, défilement automatique (bouton pause, arrêt au survol
 * et au focus, désactivé si « réduire les animations »), balayage tactile, fondu enchaîné lent et léger zoom
 * (tous deux neutralisés en mouvement réduit). Seule la 1re diapositive porte le h1 ; sa photo est prioritaire.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const h = useDict().home;
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const playing = userPlaying ?? !reducedMotion;
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  // Le texte n'est animé qu'à partir du premier changement de diapositive (rien ne retarde le premier affichage).
  const [moved, setMoved] = useState(false);
  const go = useCallback(
    (i: number) => {
      setMoved(true);
      setIndex(((i % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (!playing || hovered || count < 2) return;
    const t = setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, playing, hovered, count, go]);

  return (
    <section
      aria-roledescription={h.carousel}
      aria-label={h.heroLabel}
      className="relative isolate overflow-hidden bg-hero text-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={(e) => {
        if (!(e.target instanceof Element) || !e.target.closest("[data-hero-controls]")) return;
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="grid h-[clamp(560px,80svh,760px)] md:h-[clamp(560px,76svh,820px)] lg:h-[clamp(580px,82svh,860px)] [&>*]:col-start-1 [&>*]:row-start-1">
        {slides.map((s, i) => {
          const active = i === index;
          const Title = i === 0 ? "h1" : "h2";
          const loading = i === 0 ? "eager" : "lazy";
          return (
            <div
              key={s.title}
              role="group"
              aria-roledescription={h.slide}
              aria-label={h.slideOf.replace("{n}", String(i + 1)).replace("{count}", String(count))}
              aria-hidden={!active}
              inert={!active}
              className={`relative h-full overflow-hidden transition-opacity duration-[1100ms] ease-premium ${
                active ? "z-[1] opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {/* Fond d'ambiance (≥ 1024 px) : la même photo, très floutée, sous un voile marine. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.image}
                alt=""
                aria-hidden="true"
                loading={loading}
                className="absolute inset-0 hidden size-full scale-125 object-cover opacity-60 blur-3xl saturate-125 lg:block"
              />
              <span className="absolute inset-0 hidden bg-navy-950/40 lg:block" aria-hidden="true" />

              {/* Photo nette : plein cadre en mobile, partie droite fondue dans l'ambiance en ≥ 1024 px. */}
              <div className="myca-hero-photo absolute inset-0 overflow-hidden lg:start-[38%]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt={s.alt}
                  loading={loading}
                  fetchPriority={i === 0 ? "high" : undefined}
                  className={`size-full object-cover object-[50%_25%] lg:object-[35%_30%] ${active ? "myca-kenburns" : ""}`}
                />
              </div>

              {/* Dégradés de lisibilité (texte blanc ≥ 4,5:1 sur la zone de texte). */}
              <span
                className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_20_40/0.95)_0%,rgb(10_20_40/0.82)_40%,rgb(10_20_40/0.2)_70%,rgb(10_20_40/0.35)_100%)] lg:bg-[linear-gradient(to_right,rgb(10_20_40/0.78)_0%,rgb(10_20_40/0.5)_40%,rgb(10_20_40/0)_68%),linear-gradient(to_top,rgb(10_20_40/0.6)_0%,rgb(10_20_40/0)_32%)]"
                aria-hidden="true"
              />

              <div className="container-site relative flex h-full flex-col justify-end pb-[88px] md:pb-32 lg:justify-center lg:pb-20">
                <div className={`flex max-w-[640px] flex-col gap-4 md:gap-6 ${active && moved ? "myca-hero-copy" : ""}`}>
                  <p className="type-overline flex items-center gap-3 text-gold-400">
                    <span className="h-px w-8 bg-gold-400/70" aria-hidden="true" />
                    {s.overline}
                  </p>
                  <Title className="type-display-xl text-white">
                    {s.title}
                    <br />
                    <em className="text-gold-400">{s.titleEm}</em>
                  </Title>
                  <p className="type-body max-w-[500px] text-white/90 md:text-base">{s.text}</p>
                  <div className="mt-1 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                    <Link href={s.primary[1]} className="btn btn-light">
                      {s.primary[0]}
                      <Icon name="arrow-right" size={16} className="shrink-0" />
                    </Link>
                    <Link href={s.secondary[1]} className="btn btn-outline-light max-sm:hidden">
                      {s.secondary[0]}
                    </Link>
                    <Link href={s.secondary[1]} className="btn-link self-start text-white sm:hidden">
                      <span>{s.secondary[0]}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div data-hero-controls className="container-site flex items-center pb-3 md:pb-7 lg:pb-9">
            <span className="me-3 hidden text-xs font-semibold tracking-[0.2em] text-white/85 tabular-nums md:inline" aria-hidden="true">
              {pad(index + 1)} <span className="text-white/55">/ {pad(count)}</span>
            </span>
            <div className="-ms-2 flex md:ms-0">
              {slides.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={h.goToSlide.replace("{n}", String(i + 1))}
                  aria-current={i === index ? "true" : undefined}
                  className="group/dot flex h-11 w-11 items-center justify-center px-1.5 md:w-12"
                >
                  <span
                    className={`block h-0.5 w-full transition-colors duration-300 ${
                      i === index ? "bg-white" : "bg-white/40 group-hover/dot:bg-white/75"
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="flex-1" />
            <div className="flex gap-2">
              <button type="button" onClick={() => go(index - 1)} aria-label={h.prevSlide} className={ROUND_BTN}>
                <Icon name="chevron-left" size={18} />
              </button>
              <button type="button" onClick={() => go(index + 1)} aria-label={h.nextSlide} className={ROUND_BTN}>
                <Icon name="chevron-right" size={18} />
              </button>
              <button
                type="button"
                onClick={() => setUserPlaying(!playing)}
                aria-label={playing ? h.pause : h.play}
                className={ROUND_BTN}
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                  {playing ? (
                    <>
                      <rect x="6" y="5" width="4" height="14" />
                      <rect x="14" y="5" width="4" height="14" />
                    </>
                  ) : (
                    <path d="M7 4.5v15l12-7.5Z" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
