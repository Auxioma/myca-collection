"use client";

import { useEffect, useRef } from "react";

/**
 * Apparition douce au défilement (amélioration progressive) : le bloc est rendu visible côté serveur ;
 * le script ne le masque (classe myca-reveal) que s'il est encore hors écran et hors mouvement réduit,
 * puis le révèle quand il entre dans la fenêtre. Seuls opacité et translation changent : aucun décalage de mise en page.
 */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    el.classList.add("myca-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.setAttribute("data-shown", "");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
