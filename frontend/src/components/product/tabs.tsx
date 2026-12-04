"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/icon";

export type Tab = { id: string; label: string; content: React.ReactNode };

/**
 * Informations produit en accordéons (<details>/<summary> natifs : clavier et lecteurs d'écran sans script).
 * La première rubrique est ouverte ; une ancre (#materials…) ouvre la rubrique correspondante et la fait défiler.
 */
export function Tabs({ tabs }: { tabs: Tab[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (!tabs.some((t) => t.id === id)) return;
      const el = ref.current?.querySelector<HTMLDetailsElement>(`#panel-${CSS.escape(id)}`);
      if (!el) return;
      el.open = true;
      el.scrollIntoView({ block: "start" });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [tabs]);

  return (
    <div ref={ref} className="border-t border-line">
      {tabs.map((t, i) => (
        <details key={t.id} id={`panel-${t.id}`} open={i === 0} className="group/acc scroll-mt-24 border-b border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
            <span className="type-nav text-fg">{t.label}</span>
            <span className="relative size-4 shrink-0 text-fg" aria-hidden="true">
              <Icon name="plus" size={16} className="absolute inset-0 transition-transform duration-300 ease-premium group-open/acc:rotate-45" />
            </span>
          </summary>
          <div className="pb-7">{t.content}</div>
        </details>
      ))}
    </div>
  );
}
