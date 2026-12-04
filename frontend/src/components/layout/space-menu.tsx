"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";

/**
 * Menu déroulant du compte dans l'en-tête des espaces client et partenaire (comme le x-data « open » de Hyvä) :
 * Échap ou clic à l'extérieur le ferment ; un lien choisi aussi. Le contenu (liens, formulaire de déconnexion)
 * est rendu côté serveur et passé en enfants.
 */
export function SpaceMenu({ trigger, label, children, className = "w-56" }: {
  trigger: React.ReactNode;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex min-h-11 items-center gap-2.5 rounded-md px-1 text-left hover:bg-white/10"
      >
        {trigger}
        <span className="sr-only md:hidden">{label}</span>
        <Icon name="chevron-down" size={16} className={`hidden shrink-0 transition-transform md:block ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          className={`absolute right-0 z-30 mt-2 rounded-md border border-line bg-surface py-2 text-fg shadow-card ${className}`}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          {children}
        </ul>
      )}
    </div>
  );
}

