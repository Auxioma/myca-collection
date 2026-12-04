"use client";

import { useState } from "react";

type Image = { url: string; label: string | null };

/** Galerie produit : vignettes à gauche (desktop) ou en bande défilante (mobile), visuel principal. */
export function Gallery({ images, name }: { images: Image[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse md:items-start">
      <div className="relative aspect-square flex-1 overflow-hidden rounded-lg border border-line bg-white">
        {current && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current.url} alt={current.label || name} className="size-full object-contain p-4" fetchPriority="high" />
        )}
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto md:w-20 md:flex-col md:overflow-visible" aria-label="Vues du produit">
          {images.map((img, i) => (
            <li key={img.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Vue ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
                className="block size-18 overflow-hidden rounded-md border-2 border-line bg-white aria-[current=true]:border-accent md:size-20"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="size-full object-contain p-1" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
