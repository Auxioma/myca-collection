"use client";

import { useEffect, useRef, useState } from "react";

/** Largeur naturelle à partir de laquelle l'image est assez définie pour remplir le cadre (photo d'ambiance). */
const COVER_MIN_WIDTH = 800;

/**
 * Visuel de la bannière de catégorie. Les images de catégorie vont du packshot 256 px à la photo d'ambiance
 * 1140 px : on attend de connaître la définition réelle pour choisir le rendu. Photo assez grande → elle remplit
 * le cadre ; sinon → présentée à sa taille naturelle (jamais agrandie) sur fond neutre, masquée en mobile.
 */
export function HeroMedia({ src }: { src: string }) {
  const img = useRef<HTMLImageElement>(null);
  const [mode, setMode] = useState<"pending" | "cover" | "contain">("pending");
  const [natural, setNatural] = useState(0);

  const measure = () => {
    const el = img.current;
    if (!el || !el.complete) return;
    if (!el.naturalWidth) return setMode("contain");
    setNatural(el.naturalWidth);
    setMode(el.naturalWidth >= COVER_MIN_WIDTH ? "cover" : "contain");
  };

  // L'image peut avoir fini de charger avant l'hydratation (onLoad déjà passé).
  useEffect(measure, []);

  return (
    <div
      data-mode={mode}
      className="group/hm relative overflow-hidden bg-gray-100 data-[mode=contain]:hidden data-[mode=pending]:hidden md:data-[mode=contain]:flex md:data-[mode=pending]:block aspect-[16/10] md:aspect-auto md:h-full md:min-h-[260px] lg:min-h-[300px] items-center justify-center"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={img}
        src={src}
        alt=""
        fetchPriority="high"
        onLoad={measure}
        onError={() => setMode("contain")}
        style={mode === "contain" && natural ? { maxWidth: natural } : undefined}
        className="opacity-0 transition-opacity duration-700 ease-premium group-data-[mode=cover]/hm:absolute group-data-[mode=cover]/hm:inset-0 group-data-[mode=cover]/hm:size-full group-data-[mode=cover]/hm:object-cover group-data-[mode=cover]/hm:opacity-100 group-data-[mode=contain]/hm:w-3/5 group-data-[mode=contain]/hm:object-contain group-data-[mode=contain]/hm:mix-blend-multiply group-data-[mode=contain]/hm:opacity-100"
      />
    </div>
  );
}
