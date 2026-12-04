"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { useDict } from "@/lib/i18n/client";
import { t } from "@/lib/i18n/t";

type Image = { url: string; label: string | null };

/*
 * Les visuels du catalogue sont souvent de petits packshots (256 px de côté) : on ne les agrandit jamais au-delà
 * d'un facteur raisonnable pour éviter le flou (le cadre neutre fait le reste, comme sur les cartes produit).
 */
const MAX_UPSCALE = 1.6;
const MAX_UPSCALE_ZOOM = 2;

/**
 * Largeur réelle de chaque image (sert à plafonner l'agrandissement), lue au chargement ou, pour une image déjà
 * chargée avant l'hydratation (rendu serveur), dès le montage via la ref.
 */
function useNaturalWidths() {
  const [widths, setWidths] = useState<Record<string, number>>({});
  const record = useCallback((img: HTMLImageElement | null) => {
    const url = img?.dataset.src;
    if (!img || !url || !img.complete || !img.naturalWidth) return;
    const w = img.naturalWidth;
    setWidths((all) => (all[url] === w ? all : { ...all, [url]: w }));
  }, []);
  const onLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => record(e.currentTarget), [record]);
  return { widths, onLoad, measure: record };
}

/**
 * Galerie produit. Desktop : rail vertical de vignettes (s'il y a plusieurs vues) et grand visuel 4/5 sur fond neutre.
 * Mobile / tablette : bande défilante pleine largeur avec accroche, points et compteur. Un clic ouvre la visionneuse
 * (dialogue modal : Échap pour fermer, flèches pour naviguer, retour du focus sur le visuel d'origine).
 */
export function Gallery({ images, name }: { images: Image[]; name: string }) {
  const p = useDict().product;
  const [active, setActive] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const { widths, onLoad, measure } = useNaturalWidths();
  const count = images.length;
  const current = images[active] ?? images[0];
  const multiple = count > 1;

  const go = useCallback((i: number) => setActive((i + count) % count), [count]);

  const open = (e: React.MouseEvent<HTMLElement>, i: number) => {
    triggerRef.current = e.currentTarget;
    setActive(i);
    dialogRef.current?.showModal();
  };

  const close = () => dialogRef.current?.close();

  // Bande mobile : la vue affichée devient la vue active.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !multiple) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [multiple]);

  const scrollTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
  };

  const onDialogKey = (e: React.KeyboardEvent) => {
    if (!multiple) return;
    if (e.key === "ArrowRight") go(active + 1);
    else if (e.key === "ArrowLeft") go(active - 1);
  };

  const capped = (url: string) => (widths[url] ? { maxWidth: `min(100%, ${widths[url] * MAX_UPSCALE}px)` } : undefined);

  if (!current) {
    return <div className="aspect-portrait bg-gray-100" aria-hidden="true" />;
  }

  return (
    <div className="min-w-0">
      {/* Mobile / tablette : bande défilante pleine largeur. */}
      <div className="relative -mx-4 md:-mx-10 lg:hidden">
        <ul ref={trackRef} aria-label={p.views} className="myca-scroll-row flex snap-x snap-mandatory overflow-x-auto">
          {images.map((img, i) => (
            <li key={img.url} data-index={i} className="w-full shrink-0 snap-center">
              <button
                type="button"
                onClick={(e) => open(e, i)}
                aria-label={t(multiple ? p.zoomViewOf : p.zoomView, { n: i + 1, count })}
                className="flex aspect-portrait w-full items-center justify-center bg-gray-100 px-8 md:aspect-square"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  data-src={img.url}
                  ref={measure}
                  onLoad={onLoad}
                  alt={img.label || name}
                  style={capped(img.url)}
                  className="h-auto w-full object-contain mix-blend-multiply"
                  fetchPriority={i === 0 ? "high" : undefined}
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </button>
            </li>
          ))}
        </ul>
        {multiple && (
          <>
            <div className="absolute inset-x-0 bottom-3 flex items-center justify-center">
              {images.map((img, i) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => scrollTo(i)}
                  aria-label={t(p.showView, { n: i + 1 })}
                  aria-current={i === active ? "true" : undefined}
                  className="flex h-6 w-7 items-center justify-center"
                >
                  <span className={`block h-0.5 transition-all duration-300 ${i === active ? "w-5 bg-navy-900" : "w-2.5 bg-navy-900/30"}`} />
                </button>
              ))}
            </div>
            <span className="absolute top-4 right-4 bg-white/85 px-2 py-1 text-[11px] font-semibold tracking-[0.12em] tabular-nums" aria-hidden="true">
              {active + 1} / {count}
            </span>
          </>
        )}
      </div>

      {/* Desktop : rail de vignettes et grand visuel. */}
      <div className="hidden gap-4 lg:flex">
        {multiple && (
          <ul className="flex w-18 shrink-0 flex-col gap-3" aria-label={p.views}>
            {images.map((img, i) => (
              <li key={img.url}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={t(p.view, { n: i + 1 })}
                  aria-current={i === active ? "true" : undefined}
                  className="relative flex aspect-portrait w-full items-center justify-center bg-gray-100 p-1.5 opacity-60 transition-opacity duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 hover:opacity-100 aria-[current=true]:opacity-100 aria-[current=true]:after:bg-navy-900"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" className="max-h-full w-full object-contain mix-blend-multiply" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          onClick={(e) => open(e, active)}
          aria-label={t(p.zoomImage, { name: current.label || name })}
          className="group relative flex aspect-portrait min-w-0 flex-1 cursor-zoom-in items-center justify-center overflow-hidden bg-gray-100 p-12 xl:p-16"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={current.url}
            src={current.url}
            data-src={current.url}
            ref={measure}
            onLoad={onLoad}
            alt={current.label || name}
            style={capped(current.url)}
            className="media-zoom h-auto w-full object-contain mix-blend-multiply"
            fetchPriority="high"
          />
          <span
            className="absolute right-4 bottom-4 inline-flex items-center gap-2 bg-white px-3 py-2 text-[11px] font-semibold tracking-[0.14em] text-navy-900 uppercase opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
            aria-hidden="true"
          >
            <Icon name="plus" size={14} /> {p.zoom}
          </span>
        </button>
      </div>

      {/* Visionneuse (dialogue modal natif : focus piégé, Échap). */}
      <dialog
        ref={dialogRef}
        aria-label={t(p.viewer, { name })}
        onKeyDown={onDialogKey}
        onClose={() => triggerRef.current?.focus()}
        className="myca-lightbox m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0 text-fg backdrop:bg-navy-950/40"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8">
            <span className="type-overline truncate text-fg-muted tabular-nums">{multiple ? `${active + 1} / ${count}` : name}</span>
            <button
              type="button"
              onClick={close}
              aria-label={p.closeViewer}
              className="inline-flex size-11 shrink-0 items-center justify-center transition-colors hover:bg-gray-100"
            >
              <Icon name="x" size={22} />
            </button>
          </div>
          <div
            className="relative flex min-h-0 flex-1 cursor-zoom-out items-center justify-center bg-gray-100 px-4 py-8 md:mx-8 md:mb-8 md:px-20"
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={current.url}
              src={current.url}
              data-src={current.url}
              ref={measure}
              onLoad={onLoad}
              alt={current.label || name}
              style={widths[current.url] ? { width: `min(100%, ${widths[current.url] * MAX_UPSCALE_ZOOM}px)` } : undefined}
              loading="lazy"
              className="max-h-full object-contain mix-blend-multiply"
            />
            {multiple && (
              <>
                <button type="button" onClick={() => go(active - 1)} aria-label={p.prevView} className="absolute left-2 inline-flex size-11 items-center justify-center bg-white md:left-6">
                  <Icon name="chevron-left" size={20} />
                </button>
                <button type="button" onClick={() => go(active + 1)} aria-label={p.nextView} className="absolute right-2 inline-flex size-11 items-center justify-center bg-white md:right-6">
                  <Icon name="chevron-right" size={20} />
                </button>
              </>
            )}
          </div>
          </div>
      </dialog>
    </div>
  );
}
