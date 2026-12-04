"use client";

import { useEffect, useRef } from "react";

/**
 * Suit le défilement de l'en-tête collant sans écouteur de scroll (IntersectionObserver) et pose deux attributs
 * sur l'élément <header> qui suit immédiatement ce repère :
 * - data-stuck : le bandeau d'annonce est passé, l'en-tête colle en haut (ombre portée) ;
 * - data-compact : la barre du logo (≥ 1024 px) est sortie de l'écran, la rangée du menu affiche alors
 *   le petit logo et les actions (repère [data-header-compact-sentinel] placé en bas de cette barre).
 * Les attributs ne changent que l'apparence (opacité, visibilité, ombre) : aucun décalage de mise en page.
 */
export function HeaderObserver() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const top = ref.current;
    const header = top?.nextElementSibling;
    if (!top || !(header instanceof HTMLElement)) return;
    const compact = header.querySelector("[data-header-compact-sentinel]");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const past = !e.isIntersecting && e.boundingClientRect.top < 0;
        header.toggleAttribute(e.target === top ? "data-stuck" : "data-compact", past);
      }
    });
    io.observe(top);
    if (compact) io.observe(compact);
    return () => io.disconnect();
  }, []);

  return <div ref={ref} aria-hidden="true" className="h-0" />;
}
